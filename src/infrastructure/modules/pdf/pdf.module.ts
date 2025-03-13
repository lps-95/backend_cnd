// src/infrastructure/modules/pdf/pdf.module.ts
import { Module } from '@nestjs/common';
import { PdfController } from '@/interfaces/http/pdf/pdf.controller';
import { PdfGeneratorService } from '@/infrastructure/services/pdf-generator.service';

@Module({
  controllers: [PdfController],
  providers: [PdfGeneratorService],
  exports: [PdfGeneratorService],
})
export class PdfModule {}
