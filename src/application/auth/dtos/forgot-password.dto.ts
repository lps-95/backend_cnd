// src/application/dtos/forgot-password.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDTO {
  @ApiProperty({
    example: 'user@example.com',
    description:
      'E-mail do usuário para recuperação de senha. O link de recuperação será enviado para este e-mail.',
  })
  @IsEmail({}, { message: 'Por favor, forneça um e-mail válido.' })
  email!: string;
}
