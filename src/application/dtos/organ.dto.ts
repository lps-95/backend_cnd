// src/application/dtos/organ.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateOrganSchema, UpdateOrganSchema } from '../schemas/organ.schema';

export class CreateOrganDTO implements CreateOrganSchema {
  @ApiProperty({
    example: 'Órgão Exemplo',
    description: 'Nome do órgão público',
  })
  name!: string;

  @ApiProperty({
    example: 'SCRAPING',
    description: 'Tipo de integração do órgão',
  })
  integrationType!: 'SCRAPING' | 'API';

  @ApiProperty({
    example: 'http://link-do-orgao.com',
    description: 'URL do órgão',
  })
  url!: string;
}

export class UpdateOrganDTO implements UpdateOrganSchema {
  @ApiPropertyOptional({
    example: 'Órgão Atualizado',
    description: 'Nome atualizado do órgão',
  })
  name?: string;

  @ApiPropertyOptional({
    example: 'API',
    description: 'Tipo de integração atualizado do órgão',
  })
  integrationType?: 'SCRAPING' | 'API';

  @ApiPropertyOptional({
    example: 'http://novo-link-do-orgao.com',
    description: 'Nova URL do órgão',
  })
  url?: string;
}
