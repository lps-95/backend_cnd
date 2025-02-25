// src/infrastructure/services/pdf-generator.service.ts
import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
import { Injectable, InternalServerErrorException } from '@nestjs/common';

@Injectable()
export class PdfGeneratorService {
  /**
   * Gera um PDF a partir dos dados de uma consulta de CND.
   * Neste exemplo, usamos uma abordagem simples convertendo uma string para Buffer.
   * Em uma implementação real, você pode integrar uma biblioteca como pdfkit ou puppeteer.
   *
   * @param consultation - Dados da consulta de CND.
   * @returns Um Promise que resolve para um Buffer contendo o PDF.
   * @throws InternalServerErrorException se ocorrer algum erro durante a geração.
   */
  generatePdfFromConsultation(
    consultation: CndConsultationEntity,
  ): Promise<Buffer> {
    try {
      const content = `
Certidão Negativa de Débitos
----------------------------
Empresa: ${consultation.companyId}
Órgão: ${consultation.organId}
Status: ${consultation.status}
Data: ${new Date().toLocaleString()}
      `;
      // Retorna um Buffer com o conteúdo gerado
      return Promise.resolve(Buffer.from(content, 'utf-8'));
    } catch {
      throw new InternalServerErrorException('Erro ao gerar PDF.');
    }
  }
}
