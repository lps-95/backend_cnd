// src/application/dtos/login-user.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginUserDTO {
  @ApiProperty({
    example: 'user@mail.com',
    description: 'E-mail do usuário. Deve ser um e-mail válido para login.',
  })
  @IsEmail({}, { message: 'Por favor, forneça um e-mail válido.' })
  email!: string;

  @ApiProperty({
    example: '123456',
    description: 'Senha do usuário. Deve ter no mínimo 6 caracteres.',
  })
  @IsString()
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres.' })
  password!: string;
}
