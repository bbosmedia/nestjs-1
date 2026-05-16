import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MinLength } from "class-validator";


export class ResetPasswordDto {
    @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000" })
    @IsString()
    @IsNotEmpty()
    token: string;

    @ApiProperty({ example: "password@123" })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    password: string;

    @ApiProperty({ example: "password123" })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    confirmPassword: string;
}