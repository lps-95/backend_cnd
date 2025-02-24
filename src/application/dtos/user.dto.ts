// src/application/dtos/user.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUserDTO {
  @ApiProperty({ example: 'John Doe', description: 'Nome completo do usuário' })
  @IsString()
  @MinLength(3)
  name!: string;

  @ApiProperty({
    example: 'john@example.com',
    description: 'E-mail do usuário',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: '123456',
    description: 'Senha do usuário, mínimo 6 caracteres',
  })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiPropertyOptional({
    example: 'http://example.com/avatar.png',
    description: 'URL do avatar do usuário',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}

export class UpdateUserDTO {
  @ApiPropertyOptional({
    example: 'John Updated',
    description: 'Nome atualizado do usuário',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @ApiPropertyOptional({
    example: 'john.updated@example.com',
    description: 'Novo e-mail do usuário',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    example: '654321',
    description: 'Nova senha, mínimo 6 caracteres',
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({
    example: 'http://example.com/new-avatar.png',
    description: 'URL atualizada do avatar',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
