// src/application/dtos/company.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCompanyDTO {
  @ApiProperty({ example: 'Empresa Exemplo', description: 'Nome da empresa' })
  @IsString()
  @MinLength(3)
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
