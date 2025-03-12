// src/application/dtos/company.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateCompanyDTO {
  @ApiProperty({
    example: 'Empresa Exemplo',
    description: 'Nome da empresa (razão social)',
  })
  @IsString()
  @IsNotEmpty({ message: 'Nome da empresa é obrigatório.' })
  name!: string;

  @ApiProperty({
    example: 'Empresa Exemplo Ltda',
    description: 'Nome fantasia da empresa',
  })
  @IsString()
  @IsNotEmpty({ message: 'Nome fantasia é obrigatório.' })
  fantasyName!: string;

  @ApiProperty({
    example: 'Rua Exemplo, 123',
    description: 'Endereço da empresa',
  })
  @IsString()
  @IsNotEmpty({ message: 'Endereço é obrigatório.' })
  address!: string;

  @ApiProperty({
    example: '12345678901234',
    description: 'CNPJ da empresa (somente números)',
  })
  @IsString()
  @MinLength(14, { message: 'CNPJ deve conter 14 dígitos numéricos.' })
  cnpj!: string;

  @ApiPropertyOptional({
    example: 'empresa-exemplo',
    description: 'Slug da empresa',
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({
    example: '123456789',
    description: 'Telefone da empresa',
  })
  @IsOptional()
  @IsPhoneNumber('BR', { message: 'Telefone inválido.' })
  phone?: string;

  @ApiPropertyOptional({
    example: 'contato@empresa.com',
    description: 'E-mail da empresa',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Formato de e-mail inválido.' })
  email?: string;

  @ApiPropertyOptional({
    example: 'www.empresa.com',
    description: 'Website da empresa',
  })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({
    example: 'Tecnologia',
    description: 'Atividade principal da empresa',
  })
  @IsOptional()
  @IsString()
  main_activity?: string;

  @ApiPropertyOptional({
    example: '2020-01-01',
    description: 'Data de fundação da empresa',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Data de fundação deve ser uma data válida.' })
  founded_at?: string;

  @ApiPropertyOptional({
    example: 'João Silva',
    description: 'Nome do representante da empresa',
  })
  @IsOptional()
  @IsString()
  representative?: string;

  @ApiPropertyOptional({ example: 'active', description: 'Status da empresa' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class UpdateCompanyDTO {
  @ApiPropertyOptional({
    example: 'Empresa Atualizada',
    description: 'Nome atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'O nome deve ter pelo menos 3 caracteres.' })
  name?: string;

  @ApiPropertyOptional({
    example: 'Empresa Atualizada Ltda',
    description: 'Nome fantasia atualizado',
  })
  @IsOptional()
  @IsString()
  fantasyName?: string;

  @ApiPropertyOptional({
    example: 'Av. Atualizada, 456',
    description: 'Endereço atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    example: '12345678901234',
    description: 'CNPJ atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  cnpj?: string;

  @ApiPropertyOptional({
    example: 'empresa-atualizada',
    description: 'Slug atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({
    example: '123456789',
    description: 'Telefone atualizado da empresa',
  })
  @IsOptional()
  @IsPhoneNumber('BR', { message: 'Telefone inválido.' })
  phone?: string;

  @ApiPropertyOptional({
    example: 'contato@empresa-atualizada.com',
    description: 'E-mail atualizado da empresa',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Formato de e-mail inválido.' })
  email?: string;

  @ApiPropertyOptional({
    example: 'www.empresa-atualizada.com',
    description: 'Website atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  website?: string;
}
