import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Resend } from "resend";


@Injectable()
export class EmailService {
    private resend: Resend;

    constructor(private config: ConfigService) {
        this.resend = new Resend(this.config.get<string>("RESEND_API_KEY")!);
    }

    async sendVerificationEmail(email: string, token: string) {
        const appUrl = this.config.get<string>("APP_URL");

        const verificationUrl = `${appUrl}/api/auth/verify-email?token=${token}`;

        await this.resend.emails.send({
            from: "onboarding@bosconvertpro.com",
            to: email,
            subject: "Email Verification - NestJS Auth",
            html: `
            <h1>NestJS Auth</h1>
            <p>Please verify your email address by clicking the link below:</p>
            <a href="${verificationUrl}">Verify Email</a>
            <p>If you did not create this account, please ignore this email.</p>
            `
        })
    }


    async sendPasswordResetEmail(email: string, token: string) {
        const appUrl = this.config.get<string>("APP_URL");

        const resetUrl = `${appUrl}/api/auth/reset-password?token=${token}`;

        await this.resend.emails.send({
            from: "onboarding@bosconvertpro.com",
            to: email,
            subject: "Password Reset - NestJS Auth",
            html: `
            <h1>NestJS Auth</h1>
            <p>Please reset your password by clicking the link below:</p>
            <a href="${resetUrl}">Reset Password</a>
            <p>If you did not create this account, please ignore this email.</p>
            `
        })
    }

}