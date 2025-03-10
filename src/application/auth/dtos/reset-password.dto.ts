// src/application/dtos/reset-password.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDTO {
  @ApiProperty({
    example: 'token-gerado-pelo-email',
    description:
      'Token de recuperação enviado por e-mail. Este token é utilizado para validar a solicitação de redefinição de senha.',
  })
  @IsString({ message: 'O token de recuperação deve ser uma string válida.' })
  token!: string;

  @ApiProperty({
    example: 'novaSenha123',
    description:
      'Nova senha para o usuário. A senha deve ter no mínimo 6 caracteres e deve ser segura.',
  })
  @IsString({ message: 'A nova senha deve ser uma string válida.' })
  @MinLength(6, { message: 'A nova senha deve ter pelo menos 6 caracteres.' })
  newPassword!: string;
}
