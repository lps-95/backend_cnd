// src/application/dtos/company.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { createCompanySchema } from '../schemas/company.schema';
import { z } from 'zod';

export class CreateCompanyDTO implements z.infer<typeof createCompanySchema> {
  @ApiProperty({
    example: 'Empresa Exemplo',
    description: 'Nome da empresa (mínimo 3 caracteres)',
  })
  name!: string;

  @ApiProperty({
    example: '12345678901234',
    description: 'CNPJ da empresa',
  })
  cnpj!: string;

  @ApiProperty({
    example: 'Rua Exemplo, 123',
    description: 'Endereço da empresa',
  })
  address!: string;

  @ApiProperty({
    example: 'contato@empresa.com',
    description: 'E-mail da empresa',
  })
  email?: string;
}
