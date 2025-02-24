// src/application/dtos/reset-password.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDTO {
  @ApiProperty({
    example: 'token-gerado-pelo-email',
    description: 'Token de recuperação enviado por e-mail',
  })
  @IsString()
  token!: string;

  @ApiProperty({
    example: 'novaSenha123',
    description: 'Nova senha para o usuário (mínimo 6 caracteres)',
  })
  @IsString()
  @MinLength(6)
  newPassword!: string;
}
