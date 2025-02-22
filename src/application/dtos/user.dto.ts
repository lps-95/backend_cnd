// src/application/dtos/user.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { z } from 'zod';

/**
 * ZOD Schemas para validação interna e tipagem automática.
 */

// Schema para criação de usuário
export const createUserSchema = z.object({
  name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('Formato de e-mail inválido'),
  // Note que se você está recebendo a senha em texto puro, use "password" no DTO e "passwordHash" só internamente.
  passwordHash: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  avatarUrl: z.string().optional(),
});

// Schema para atualização de usuário
export const updateUserSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().optional(),
});

// Tipos inferidos automaticamente a partir dos schemas
export type CreateUserSchema = z.infer<typeof createUserSchema>;
export type UpdateUserSchema = z.infer<typeof updateUserSchema>;

/**
 * DTOs utilizando class-validator para validação dos dados enviados via requisição.
 */

// DTO para criação de usuário

export class CreateUserDTO {
  @ApiProperty({
    example: 'João Silva',
    description: 'Nome do usuário (mínimo 3 caracteres)',
  })
  @IsString()
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres' })
  name!: string;

  @ApiProperty({
    example: 'joao@mail.com',
    description: 'E-mail válido do usuário',
  })
  @IsEmail({}, { message: 'Formato de e-mail inválido' })
  email!: string;

  @ApiProperty({
    example: '123456',
    description: 'Senha do usuário (mínimo 6 caracteres)',
  })
  @IsString()
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  password!: string;

  @ApiPropertyOptional({
    example: 'https://exemplo.com/avatar.jpg',
    description: 'URL opcional do avatar do usuário',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}

// DTO para atualização de usuário
export class UpdateUserDTO {
  @ApiPropertyOptional({
    example: 'João Silva 2.0',
    description: 'Nome atualizado do usuário (mínimo 3 caracteres)',
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres' })
  name?: string;

  @ApiPropertyOptional({
    example: 'joao2@mail.com',
    description: 'E-mail atualizado do usuário',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Formato de e-mail inválido' })
  email?: string;

  @ApiPropertyOptional({
    example: '654321',
    description: 'Nova senha do usuário (mínimo 6 caracteres)',
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  password?: string;

  @ApiPropertyOptional({
    example: 'https://exemplo.com/avatar-atualizado.jpg',
    description: 'URL do avatar do usuário',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
