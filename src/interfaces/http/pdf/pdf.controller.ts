// src/interfaces/http/pdf/pdf.controller.ts
import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { PdfGeneratorService } from '@/infrastructure/services/pdf-generator.service';

@ApiTags('PDF')
@ApiBearerAuth()
@Controller('pdf')
@UseGuards(JwtAuthGuard)
export class PdfController {
  constructor(private readonly pdfGeneratorService: PdfGeneratorService) {}

  @Get('download')
  @ApiOperation({
    summary: 'Gera e faz o download do PDF da consulta',
    description: 'Gera o PDF da página informada e o retorna para download.',
  })
  @ApiResponse({
    status: 200,
    description: 'PDF gerado com sucesso.',
  })
  async downloadPdf(
    @Query('url') url: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const pdfBuffer = await this.pdfGeneratorService.generatePdf(url);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="certidao.pdf"',
        'Content-Length': pdfBuffer.length,
      });
      res.send(pdfBuffer);
    } catch (error) {
      res.status(500).send({ message: 'Erro ao gerar o PDF.' });
    }
  }
}
