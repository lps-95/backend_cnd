/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import axios from 'axios';
import cheerio from 'cheerio';
import PDFKit from 'pdfkit';

@Injectable()
export class CertidaoService {
  private readonly logger = new Logger(CertidaoService.name);

  /**
   * Faz o scraping no site do órgão e gera o PDF da certidão.
   */
  async scrapeAndGeneratePdf(
    consultationId: string,
    organUrl: string,
  ): Promise<Buffer> {
    try {
      // Passo 1: Acessar o site e fazer o scraping para coletar dados da certidão
      const response = await axios.get(organUrl); // Correct destructuring here
      const $ = cheerio.load(response.data); // Use response.data directly

      // Extração de dados da página, como o status da certidão e outros dados
      const status = $('span.status-certidao').text(); // Example selector
      const documentLink = $('a.certidao-link').attr('href'); // Link to the document

      if (!status || !documentLink) {
        throw new InternalServerErrorException(
          'Dados necessários não encontrados no site do órgão.',
        );
      }

      // Passo 2: Criar o conteúdo do PDF com os dados coletados
      const doc = new PDFKit();
      const buffers: Buffer[] = []; // Explicitly type as Buffer[]

      doc.on('data', (chunk: Buffer) => buffers.push(chunk)); // Ensure chunk is typed as Buffer

      doc
        .fontSize(20)
        .text('Certidão Negativa de Débitos', { align: 'center' });
      doc
        .fontSize(12)
        .moveDown()
        .text(`Consultação ID: ${consultationId}`)
        .moveDown()
        .text(`Status: ${status}`)
        .moveDown()
        .text(`Documento: ${documentLink}`)
        .moveDown()
        .text(`Data: ${new Date().toLocaleString()}`);

      // Finalizar o PDF
      doc.end();

      // Retornar o buffer concatenado com o PDF gerado
      return Buffer.concat(buffers); // Properly handle buffers array
    } catch (error: unknown) {
      // Caso ocorra algum erro no processo de scraping ou geração do PDF
      if (error instanceof Error) {
        this.logger.error(`Erro ao processar a certidão: ${error.message}`);
        throw new InternalServerErrorException(
          'Erro ao gerar o PDF da certidão.',
          error.message,
        );
      }
      throw new InternalServerErrorException('Erro desconhecido ao gerar PDF.');
    }
  }
}
