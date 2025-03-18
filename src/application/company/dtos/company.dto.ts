// src/application/dtos/company.dto.ts
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MinLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddressDTO {
  @ApiProperty({ example: 'Rua Exemplo', description: 'Rua da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Rua é obrigatória.' })
  rua!: string;

  @ApiProperty({ example: '123', description: 'Número da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Número é obrigatório.' })
  numero!: string;

  @ApiProperty({ example: 'Centro', description: 'Bairro da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Bairro é obrigatório.' })
  bairro!: string;

  @ApiProperty({ example: 'Cidade Exemplo', description: 'Cidade da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Cidade é obrigatória.' })
  cidade!: string;

  @ApiProperty({ example: 'SP', description: 'Estado da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Estado é obrigatório.' })
  estado!: string;

  @ApiProperty({ example: '12345-678', description: 'CEP da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'CEP é obrigatório.' })
  cep!: string;
}

export class CreateCompanyDTO {
  @ApiProperty({ example: 'Empresa Exemplo', description: 'Nome da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Nome da empresa é obrigatório.' })
  name!: string;

  @ApiProperty({ example: 'Empresa Fantasia', description: 'Nome fantasia' })
  @IsString()
  @IsNotEmpty({ message: 'Nome fantasia é obrigatório.' })
  fantasyName!: string;

  @ApiProperty({ example: '12345678901234', description: 'CNPJ da empresa' })
  @IsString()
  @MinLength(14, { message: 'CNPJ deve conter 14 dígitos numéricos.' })
  cnpj!: string;

  @ApiPropertyOptional({
    example: 'contato@empresa.com',
    description: 'E-mail',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Formato de e-mail inválido.' })
  email?: string;

  @ApiPropertyOptional({ example: '(11) 98765-4321', description: 'Telefone' })
  @IsOptional()
  @IsPhoneNumber('BR', { message: 'Telefone inválido.' })
  phone?: string;

  @ApiPropertyOptional({
    example: '2020-01-01',
    description: 'Data de fundação',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Data de fundação inválida.' })
  founded_at?: string | Date;

  @ApiPropertyOptional({
    example: 'Tecnologia',
    description: 'Atividade principal',
  })
  @IsOptional()
  @IsString()
  main_activity?: string;

  @ApiPropertyOptional({ example: 'www.empresa.com', description: 'Website' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({ example: 'João Silva', description: 'Representante' })
  @IsOptional()
  @IsString()
  representative?: string;

  @ApiProperty({ type: AddressDTO, description: 'Endereço completo' })
  address!: AddressDTO;
}

export class UpdateCompanyDTO {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  fantasyName?: string;

  @IsOptional()
  @IsString()
  cnpj?: string;

  @IsOptional()
  @IsString()
  inscricaoEstadual?: string;

  @IsOptional()
  @IsString()
  rua?: string;

  @IsOptional()
  @IsString()
  numero?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  cidade?: string;

  @IsOptional()
  @IsString()
  estado?: string;

  @IsOptional()
  @IsString()
  cep?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsPhoneNumber('BR')
  phone?: string;

  @IsOptional()
  @IsPhoneNumber('BR')
  celular?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  main_activity?: string;

  @IsOptional()
  @IsDateString()
  founded_at?: string;

  @IsOptional()
  @IsString()
  representative?: string;

  @IsOptional()
  status?: 'ACTIVE' | 'INACTIVE';

  @ApiProperty({ type: AddressDTO, description: 'Endereço completo' })
  address!: AddressDTO;
}
