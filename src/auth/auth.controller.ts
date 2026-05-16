import {
    Controller,
    Post,
    Get,
    Query,
    HttpCode,
    HttpStatus,
    Body,
    Res,
    Req
}
    from "@nestjs/common"

import type { Response, Request } from "express";
import { AuthService } from "./auth.service";
import { ApiOperation, ApiTags, ApiBearerAuth, ApiCookieAuth, ApiBody } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler";
import { RegisterDto } from "./dto/register.dto"
import { LoginDto } from "./dto/login.dto"
import type { User } from "src/db/schema"
import { Public } from "src/common/decorators/public.decorator"
import { CurrentUser } from "src/common/decorators/current-user.decorator"
import { ForgotPasswordDto } from "./dto/forget-password.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";


@ApiTags("Auth")
@Controller("auth")
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    // Post /api/auth/register
    @Public()
    @ApiOperation({ summary: "Register a new user" })
    @Post("register")
    async register(@Body() dto: RegisterDto, @Res() res: Response) {
        return this.authService.register(dto, res);
    }


    // Get /api/auth/verify-email?token=...
    @Public()
    @ApiOperation({ summary: "Verify email address and auto login" })
    @Get("verify-email")
    async verifyEmail(@Query("token") token: string, @Res({ passthrough: true }) res: Response) {
        return this.authService.verifyEmail(token, res);
    }

    // Post /api/auth/login
    @Public()
    @Throttle({ default: { limit: 5, ttl: 60000 } })
    @ApiOperation({ summary: "Login" })
    @Post("login")
    @HttpCode(HttpStatus.OK)
    async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
        return this.authService.login(dto, res);
    }

    // Post api/auth/refresh
    @Public()
    @Post("refresh")
    @HttpCode(HttpStatus.OK)
    @ApiCookieAuth("refreshToken")
    @ApiOperation({ summary: "Refresh access token using refresh token cookie" })
    async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        const refreshTokenCookie = req.cookies?.refreshToken;
        return this.authService.refresh(refreshTokenCookie, res);
    }

    // POST /api/auth/logout
    @Post("logout")
    @ApiBearerAuth()
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: "Logout by clearing refresh token cookie" })
    async logout(@CurrentUser() user: User, @Res({ passthrough: true }) res: Response) {
        return this.authService.logout(user.id, res);
    }

    // GET /api/auth/me
    @Get("me")
    @ApiBearerAuth()
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: "Get current user" })
    me(@CurrentUser() user: User) {
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            isVerified: user.isVerified,

        };
    }

    // POST /api/auth/forgot-password
    @Public()
    @Throttle({ default: { limit: 3, ttl: 60000 } })
    @ApiOperation({ summary: "Request password reset email" })
    @ApiBody({ type: ForgotPasswordDto })
    @Post("forgot-password")
    @HttpCode(HttpStatus.OK)
    async forgotPassword(@Body() dto: ForgotPasswordDto) {
        return this.authService.forgotPassword(dto.email)
    }


    // POST /api/auth/reset-password
    @Public()
    @ApiOperation({ summary: "Reset password using token" })
    @ApiBody({ type: ResetPasswordDto })
    @Post("reset-password")
    @HttpCode(HttpStatus.OK)
    async resetPassword(@Body() dto: ResetPasswordDto) {
        return this.authService.resetPassword(dto.token, dto.password, dto.confirmPassword);
    }

}


