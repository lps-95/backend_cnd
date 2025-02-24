// src/application/dtos/forgot-password.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDTO {
  @ApiProperty({
    example: 'user@example.com',
    description: 'E-mail do usuário que deseja recuperar a senha',
  })
  @IsEmail()
  email!: string;
}
