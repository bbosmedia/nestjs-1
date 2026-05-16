import {
    Injectable,
    ConflictException,
    UnauthorizedException,
    NotAcceptableException
} from "@nestjs/common";

import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { UserService } from "src/users/user.service";
import { EmailService } from "./email.service";

import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";

import type { RegisterDto } from "./dto/register.dto";
import type { LoginDto } from "./dto/login.dto";
import type { Response } from "express";
import { User } from "src/db/schema";


@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly emailService: EmailService,
        private readonly configService: ConfigService,
        private readonly jwtService: JwtService,
    ) { }

    private async generateTokens(user: User) {
        const payload = {
            sub: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        }

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>("JWT_ACCESS_SECRET"),
                expiresIn: this.configService.get("JWT_ACCESS_EXPIRES_IN"),
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
                expiresIn: this.configService.get("JWT_REFRESH_EXPIRES_IN"),
            }),
        ]);

        return { accessToken, refreshToken };
    }

    private async saveRefreshToken(userId: string, refreshToken: string) {
        const refreshTokenHash = await bcrypt.hash(refreshToken, 12);
        await this.userService.update(userId, {
            refreshTokenHash, updatedAt: new Date()
        });
    }

    private async setResetTokenCookie(refreshToken: string, res: Response) {
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }

    async register(dto: RegisterDto, res: Response) {
        const { name, email, password } = dto;

        const existingUser = await this.userService.findByEmail(email);
        if (existingUser) {
            throw new ConflictException("Email already exists");
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const verificationToken = crypto.randomBytes(32).toString("hex");
        const verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const user = await this.userService.create({
            name,
            email,
            passwordHash,
            verificationToken,
            verificationTokenExpiresAt,
        });

        await this.emailService.sendVerificationEmail(user.email, verificationToken);

        return {
            message: "User registered successfully. Please check your email to verify your account.",
        };
    }

    async login(dto: LoginDto, res: Response) {
        const { email, password } = dto;

        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new UnauthorizedException("Invalid credentials");
        }

        if (!user.isVerified) {
            throw new UnauthorizedException("Please verify your email address");
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException("Invalid credentials");
        }

        const tokens = await this.generateTokens(user);


        const { accessToken, refreshToken } = tokens;

        await this.saveRefreshToken(user.id, refreshToken);

        this.setResetTokenCookie(refreshToken, res);

        return {
            message: "Login successful",
            accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        };
    }


    async refresh(refreshToken: string, res: Response) {
        if (!refreshToken) {
            throw new UnauthorizedException("Refresh token is required");
        }

        let payload: { email: string, sub: string, role: string };

        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
            });
        } catch (error) {
            throw new UnauthorizedException("Invalid refresh token or expired");
        }

        const user = await this.userService.findById(payload.sub);
        if (!user || !user.refreshTokenHash) {
            throw new UnauthorizedException("Invalid refresh token");
        }

        const isTokenValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
        if (!isTokenValid) {
            throw new UnauthorizedException("Invalid refresh token");
        }

        const tokens = await this.generateTokens(user);

        const { accessToken, refreshToken: newRefreshToken } = tokens;

        await this.saveRefreshToken(user.id, newRefreshToken);

        this.setResetTokenCookie(newRefreshToken, res);

        return {
            accessToken
        };
    }

    async logout(userId: string, res: Response) {
        res.clearCookie("refreshToken");
        const user = await this.userService.findById(userId);
        if (user) {
            await this.userService.update(userId, {
                refreshTokenHash: null, updatedAt: new Date()
            });
        }

        return {
            message: "Logout successfully",
        };
    }

    async verifyEmail(token: string, res: Response) {
        const user = await this.userService.findByVerificationToken(token);
        if (!user || !user.verificationToken) {
            throw new NotAcceptableException("Invalid verification token");
        }
        if (user.verificationTokenExpiresAt && user.verificationTokenExpiresAt <= new Date()) {
            throw new NotAcceptableException("Verification token expired. Please request a new verification email");
        }
        if (user.isVerified) {
            throw new NotAcceptableException("Email already verified");
        }
        await this.userService.update(user.id, {
            isVerified: true,
            verificationToken: null,
            verificationTokenExpiresAt: null,
            updatedAt: new Date()
        });

        const { accessToken, refreshToken } = await this.generateTokens(user);
        await this.saveRefreshToken(user.id, refreshToken);
        this.setResetTokenCookie(refreshToken, res);
        return {
            message: "Email verified successfully. Now you are logged in",
            accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        };
    }

    async forgotPassword(email: string) {
        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new NotAcceptableException("User not found");
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await this.userService.update(user.id, {
            resetToken,
            resetTokenExpiresAt, updatedAt: new Date()
        });

        await this.emailService.sendPasswordResetEmail(user.email, resetToken);

        return {
            message: "If an account with this email exists, a password reset email has been sent",
        };
    }

    async resetPassword(token: string, password: string, confirmPassword: string) {
        if (password !== confirmPassword) {
            throw new NotAcceptableException("Passwords do not match");
        }
        const user = await this.userService.findByResetToken(token);
        if (!user || !user.resetToken) {
            throw new NotAcceptableException("Invalid reset token");
        }
        if (user.resetTokenExpiresAt && user.resetTokenExpiresAt <= new Date()) {
            throw new NotAcceptableException("Reset token expired. Please request a new reset token");
        }
        const passwordHash = await bcrypt.hash(password, 12);
        await this.userService.update(user.id, {
            passwordHash,
            resetToken: null,
            resetTokenExpiresAt: null,
            updatedAt: new Date()
        });
        return {
            message: "Password reset successfully. You can login now",
        };
    }
}