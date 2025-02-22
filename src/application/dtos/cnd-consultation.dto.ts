import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCndConsultationDTO {
  @ApiProperty({ example: 'company-uuid', description: 'ID da empresa' })
  companyId!: string;

  @ApiProperty({ example: 'organ-uuid', description: 'ID do órgão' })
  organId!: string;
}

export class UpdateCndConsultationDTO {
  @ApiProperty({ example: 'COMPLETED', description: 'Status da consulta' })
  status!: string;

  @ApiPropertyOptional({
    example: 'https://link-to-pdf.com/pdf',
    description: 'URL do resultado PDF',
  })
  resultUrl?: string;

  @ApiPropertyOptional({
    example: '2023-01-01T00:00:00.000Z',
    description: 'Data de conclusão da consulta',
  })
  completedAt?: Date;
}

export class CndConsultationHistoryDTO {
  @ApiProperty({ example: 'consultation-uuid', description: 'ID da consulta' })
  id!: string;

  @ApiProperty({ example: 'company-uuid', description: 'ID da empresa' })
  companyId!: string;

  @ApiPropertyOptional({
    example: 'organ-uuid',
    description: 'ID do órgão (opcional)',
  })
  organId?: string;

  @ApiProperty({ example: 'COMPLETED', description: 'Status da consulta' })
  status!: string;

  @ApiPropertyOptional({
    example: 'https://link-to-pdf.com/pdf',
    description: 'URL do resultado da consulta',
  })
  resultUrl?: string;

  @ApiProperty({
    example: '2023-01-01T00:00:00.000Z',
    description: 'Data de solicitação da consulta',
  })
  requestedAt!: Date;

  @ApiPropertyOptional({
    example: '2023-01-02T00:00:00.000Z',
    description: 'Data de conclusão da consulta',
  })
  completedAt?: Date;
}
