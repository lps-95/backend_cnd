// src/application/dtos/user.dto.ts
import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class CreateUserDTO {
  @ApiProperty({ example: 'João Silva', description: 'Nome completo' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres' })
  name!: string;

  @ApiProperty({ example: 'joao@mail.com', description: 'E-mail válido' })
  @IsNotEmpty({ message: 'O e-mail é obrigatório' })
  @IsEmail({}, { message: 'Formato de e-mail inválido' })
  email!: string;

  @ApiProperty({ example: '123456', description: 'Senha do usuário' })
  @IsNotEmpty({ message: 'A senha é obrigatória' })
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  password!: string;
}

export class UpdateUserDTO {
  @ApiProperty({
    example: 'João Silva Atualizado',
    description: 'Nome atualizado do usuário (mínimo 3 caracteres)',
  })
  name?: string;

  @ApiProperty({
    example: 'joao.atualizado@mail.com',
    description:
      'Novo e-mail do usuário (não atualizável se a regra não permitir)',
  })
  email?: string;

  @ApiProperty({
    example: '654321',
    description: 'Nova senha do usuário (mínimo 6 caracteres)',
  })
  password?: string;

  @ApiProperty({
    example: 'https://exemplo.com/avatar-atualizado.jpg',
    description: 'URL do avatar atualizado do usuário',
  })
  avatarUrl?: string;
}

