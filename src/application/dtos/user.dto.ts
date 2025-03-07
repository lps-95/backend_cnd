// src/application/dtos/user.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { CreateUserSchema, UpdateUserSchema } from '../schemas/user.schema';

export class CreateUserDTO implements CreateUserSchema {
  @ApiProperty({
    example: 'João Silva',
    description: 'Nome completo do usuário (mínimo 3 caracteres)',
  })
  name!: string;

  @ApiProperty({
    example: 'joao@mail.com',
    description: 'E-mail válido do usuário',
  })
  email!: string;

  @ApiProperty({
    example: '123456',
    description: 'Senha do usuário (mínimo 6 caracteres)',
  })
  password!: string;
}

export class UpdateUserDTO implements UpdateUserSchema {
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
