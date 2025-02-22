import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { z } from 'zod';

// 🔹 ZOD Schema para criação de usuário (usado internamente)
export const createUserSchema = z.object({
  name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('Formato de e-mail inválido'),
  passwordHash: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  avatarUrl: z.string().optional(),
});

// 🔹 ZOD Schema para atualização de usuário
export const updateUserSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().optional(),
});

// 🔹 Tipos inferidos para tipagem automática no código
export type CreateUserSchema = z.infer<typeof createUserSchema>;
export type UpdateUserSchema = z.infer<typeof updateUserSchema>;

// 🔹 Classe DTO para criação de usuário (usando class-validator)
export class CreateUserDTO {
  @IsString()
  @MinLength(3)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}

// 🔹 Classe DTO para atualização de usuário (usando class-validator)
export class UpdateUserDTO {
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
