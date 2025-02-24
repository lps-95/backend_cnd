// src/application/dtos/cnd-consultation.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateCndConsultationDTO {
  @ApiProperty({
    example: 'company-uuid',
    description: 'ID da empresa que realiza a consulta',
  })
  @IsString()
  companyId!: string;

  @ApiProperty({
    example: 'organ-uuid',
    description: 'ID do órgão público para a consulta',
  })
  @IsString()
  organId!: string;

  @ApiProperty({
    example: 'PENDING',
    description: 'Status inicial da consulta',
  })
  @IsString()
  status!: string;
}

export class UpdateCndConsultationDTO {
  @ApiPropertyOptional({
    example: 'COMPLETED',
    description: 'Status atualizado da consulta',
  })
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    example: 'http://link.para.pdf',
    description: 'URL do resultado (PDF) da consulta',
  })
  @IsString()
  resultUrl?: string;
}
