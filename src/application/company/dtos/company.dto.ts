import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';

/**
 * DTO para Endereço da empresa
 */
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

/**
 * DTO para criação de empresa
 */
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
  @ValidateNested()
  @Type(() => AddressDTO)
  address!: AddressDTO;

  @ApiPropertyOptional({ example: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] })
  @IsOptional()
  status?: 'ACTIVE';

  @ApiProperty({ example: 'empresa-exemplo', description: 'Slug da empresa' })
  @IsString()
  @IsNotEmpty({ message: 'Slug é obrigatório.' })
  slug!: string; // ✅ Correto!
}

/**
 * DTO para atualização de empresa
 */
export class UpdateCompanyDTO {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fantasyName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cnpj?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  inscricaoEstadual?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDTO)
  address?: AddressDTO; // Agora address é um objeto aninhado, igual no CreateCompanyDTO

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsPhoneNumber('BR')
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsPhoneNumber('BR')
  celular?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  main_activity?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  founded_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  representative?: string;

  @ApiPropertyOptional({ example: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] })
  @IsOptional()
  status?: 'ACTIVE' | 'INACTIVE';
}
