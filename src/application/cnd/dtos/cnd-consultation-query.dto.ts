// src/application/dtos/cnd-consultation-query.dto.ts

import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

/**
 * DTO para a consulta de CND por empresa e órgão.
 */
export class CndConsultationQueryDTO {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsString()
  @IsNotEmpty()
  organId!: string;
}

/**
 * DTO para a consulta de histórico de CNDs.
 * Suporta paginação com valores opcionais.
 */
export class CndConsultationHistoryQueryDTO {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'A página deve ser maior ou igual a 1.' })
  @Max(100, { message: 'O número máximo de páginas é 100.' })
  page?: number = 1; // Valor padrão de 1
}

/**
 * DTO para o download da consulta de CND.
 */
export class CndConsultationDownloadQueryDTO {
  @IsString()
  @IsNotEmpty()
  consultationId!: string;
}
