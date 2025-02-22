// src/application/dtos/user.dto.ts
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
  @IsString()
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres' })
  name!: string;

  @IsEmail({}, { message: 'Formato de e-mail inválido' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  password!: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}

// DTO para atualização de usuário
export class UpdateUserDTO {
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres' })
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Formato de e-mail inválido' })
  email?: string; // Geralmente, se o e-mail não pode ser atualizado, este campo pode ser removido

  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  password?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
