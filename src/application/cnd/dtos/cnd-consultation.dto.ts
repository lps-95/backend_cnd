// src/application/dtos/cnd-consultation.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CreateCndConsultationSchema,
  UpdateCndConsultationSchema,
} from '../schemas/cnd-consultation.schema';

export class CreateCndConsultationDTO implements CreateCndConsultationSchema {
  @ApiProperty({
    example: 'company-uuid',
    description: 'ID da empresa que realiza a consulta',
  })
  companyId!: string;

  @ApiProperty({
    example: 'organ-uuid',
    description: 'ID do órgão público para a consulta',
  })
  organId!: string;

  @ApiProperty({
    example: 'PENDING',
    description: 'Status inicial da consulta',
    enum: ['PENDING', 'COMPLETED', 'FAILED'],
  })
  status!: 'PENDING' | 'COMPLETED' | 'FAILED';
}

export class UpdateCndConsultationDTO implements UpdateCndConsultationSchema {
  @ApiPropertyOptional({
    example: 'COMPLETED',
    description: 'Status atualizado da consulta',
    enum: ['PENDING', 'COMPLETED', 'FAILED'],
  })
  status?: 'PENDING' | 'COMPLETED' | 'FAILED';

  @ApiPropertyOptional({
    example: 'http://link.para.pdf',
    description: 'URL do resultado (PDF) da consulta',
  })
  resultUrl?: string;
}
