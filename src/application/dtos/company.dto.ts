// src/application/dtos/company.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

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
}

export class UpdateCompanyDTO {
  @ApiPropertyOptional({
    example: 'Empresa Atualizada',
    description: 'Nome atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @ApiPropertyOptional({
    example: 'Av. Atualizada, 456',
    description: 'Endereço atualizado da empresa',
  })
  @IsOptional()
  @IsString()
  address?: string;
}
