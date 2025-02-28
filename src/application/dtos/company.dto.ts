// src/application/dtos/company.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

// src/application/dtos/company.dto.ts
import { IsDateString, IsOptional, IsPhoneNumber } from 'class-validator';

export class CreateCompanyDTO {
  @ApiProperty({ example: 'Empresa Exemplo', description: 'Nome da empresa' })
  @IsString()
  name!: string;

  @ApiProperty({
    example: 'Rua Exemplo, 123',
    description: 'Endereço da empresa',
  })
  @IsString()
  address!: string;

  @ApiProperty({
    example: '12345678901234',
    description: 'CPF ou CNPJ da empresa',
  })
  @IsString()
  cpfCnpj!: string;

  @ApiPropertyOptional({
    example: '123456789',
    description: 'Telefone da empresa',
  })
  @IsOptional()
  @IsPhoneNumber('BR')
  phone?: string;

  @ApiPropertyOptional({
    example: 'contato@empresa.com',
    description: 'E-mail da empresa',
  })
  @IsOptional()
  @IsString()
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
    description: 'Atividade principal',
  })
  @IsOptional()
  @IsString()
  main_activity?: string;

  @ApiPropertyOptional({
    example: '2020-01-01',
    description: 'Data de fundação',
  })
  @IsOptional()
  @IsDateString()
  founded_at?: Date;

  @ApiPropertyOptional({
    example: 'João Silva',
    description: 'Nome do representante',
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
  @IsString()
  @MinLength(3)
  name?: string;

  @ApiPropertyOptional({
    example: 'Av. Atualizada, 456',
    description: 'Endereço atualizado da empresa',
  })
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    example: '12345678901234',
    description: 'CPF ou CNPJ atualizado da empresa',
  })
  @IsString()
  cpfCnpj?: string;
}
