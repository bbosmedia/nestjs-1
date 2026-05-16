import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator"


export class CreateTaskDto {
    @ApiProperty({ example: "Task 1" })
    @IsString()
    @IsNotEmpty()
    title!: string

    @ApiProperty({ example: "Description 1", required: false })
    @IsString()
    @IsOptional()
    description?: string
}