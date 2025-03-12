import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import PDFKit from 'pdfkit';

// Importa o Puppeteer via require
const puppeteer = require('puppeteer');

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
    let browser: any = null;
    let page: any = null;
    try {
      // Inicializa o Puppeteer
      browser = await puppeteer.launch({ headless: true });
      page = await browser.newPage();

      // Acessa a URL do órgão
      await page.goto(organUrl, { waitUntil: 'domcontentloaded' });

      // Realiza o scraping da página
      const status: string = await page.$eval(
        'span.status-certidao',
        (el: any) => el.textContent || '',
      );
      const documentLink: string = await page.$eval(
        'a.certidao-link',
        (el: any) => el.href || '',
      );

      if (!status || !documentLink) {
        throw new InternalServerErrorException(
          'Dados necessários não encontrados no site do órgão.',
        );
      }

      // Cria o conteúdo do PDF com os dados coletados
      const doc = new PDFKit();
      const buffers: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => buffers.push(chunk));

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
      doc.end();

      return Buffer.concat(buffers);
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(`Erro ao processar a certidão: ${error.message}`);
        throw new InternalServerErrorException(
          'Erro ao gerar o PDF da certidão.',
          error.message,
        );
      }
      throw new InternalServerErrorException('Erro desconhecido ao gerar PDF.');
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }
}
