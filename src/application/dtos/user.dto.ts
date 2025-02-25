import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { z } from 'zod';

/**
 * Schemas Zod para validação interna e tipagem automática.
 */
export const createUserSchema = z.object({
  name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('Formato de e-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export const updateUserSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().optional(),
});

export type CreateUserSchema = z.infer<typeof createUserSchema>;
export type UpdateUserSchema = z.infer<typeof updateUserSchema>;

/**
 * DTOs para requisições HTTP.
 */
export class CreateUserDTO {
  @ApiProperty({
    example: 'João Silva',
    description: 'Nome completo do usuário (mínimo 3 caracteres)',
  })
  @IsString()
  @MinLength(3)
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
  @MinLength(6)
  password!: string;
}

export class UpdateUserDTO {
  @ApiPropertyOptional({
    example: 'João Silva Atualizado',
    description: 'Nome atualizado do usuário (mínimo 3 caracteres)',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @ApiPropertyOptional({
    example: 'joao.atualizado@mail.com',
    description:
      'Novo e-mail do usuário (não atualizável se a regra não permitir)',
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
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({
    example: 'https://exemplo.com/avatar-atualizado.jpg',
    description: 'URL do avatar atualizado do usuário',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
