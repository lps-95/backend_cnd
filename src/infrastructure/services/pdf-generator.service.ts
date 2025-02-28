/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import PDFKit from 'pdfkit'; // Importação correta do PDFKit

@Injectable()
export class PdfGeneratorService {
  /**
   * Gera um PDF a partir dos dados de uma consulta de CND.
   * Usando o PDFKit para criar o conteúdo PDF de forma programática.
   *
   * @param consultation - Dados da consulta de CND.
   * @returns Um Promise que resolve para um Buffer contendo o PDF.
   * @throws InternalServerErrorException se ocorrer algum erro durante a geração.
   */
  async generatePdfFromConsultation(
    consultation: CndConsultation,
  ): Promise<Buffer> {
    try {
      // Verificação de que 'consultation' tem as propriedades corretamente tipadas
      if (
        !consultation ||
        !consultation.companyId ||
        !consultation.organId ||
        !consultation.status
      ) {
        throw new InternalServerErrorException(
          'Dados inválidos para gerar o PDF.',
        );
      }

      // Criando o documento PDF com PDFKit
      const doc = new PDFKit();
      const buffers: Buffer[] = [];

      // Ouça o evento 'data' para acumular o conteúdo do PDF em um buffer
      doc.on('data', (chunk: Buffer) => buffers.push(chunk)); // Tipagem corrigida

      // Defina o título do PDF
      doc
        .fontSize(20)
        .text('Certidão Negativa de Débitos', { align: 'center' });

      // Adicione os detalhes da consulta no PDF
      doc.fontSize(12).moveDown().text(`Empresa: ${consultation.companyId}`);
      doc.text(`Órgão: ${consultation.organId}`);
      doc.text(`Status: ${consultation.status}`);
      doc.text(`Data: ${new Date().toLocaleString()}`);

      // Finaliza o documento
      doc.end();

      // Retorne o buffer concatenado que contém o PDF gerado
      return new Promise((resolve) => {
        const result = Buffer.concat(buffers);
        resolve(result);
      });
    } catch (error: unknown) {
      // Caso o erro seja de tipo "Error", processamos ele corretamente
      if (error instanceof Error) {
        throw new InternalServerErrorException(
          'Erro ao gerar PDF.',
          error.message,
        );
      } else {
        // Caso o erro não seja do tipo Error, lançamos um erro genérico
        throw new InternalServerErrorException(
          'Erro desconhecido ao gerar PDF.',
        );
      }
    }
  }
}
