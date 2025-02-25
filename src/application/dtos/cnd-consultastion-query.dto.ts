// src/application/dtos/cnd-consultation-query.dto.ts
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CndConsultationQueryDTO {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsString()
  @IsNotEmpty()
  organId!: string;
}

export class CndConsultationHistoryQueryDTO {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;
}

export class CndConsultationDownloadQueryDTO {
  @IsString()
  @IsNotEmpty()
  consultationId!: string;
}
