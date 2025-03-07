import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import PDFKit from 'pdfkit';
import puppeteer, { Browser, Page } from 'puppeteer'; // Importando as tipagens corretas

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
    let browser: Browser | null = null; // Inicializando a variável com null
    let page: Page | null = null; // Inicializando a variável com null
    try {
      // Passo 1: Inicializa o Puppeteer
      browser = await puppeteer.launch({ headless: true });
      page = await browser.newPage(); // Garantindo que a variável page seja do tipo Page

      // Passo 2: Acessar a URL do órgão
      await page.goto(organUrl, { waitUntil: 'domcontentloaded' });

      // Passo 3: Realiza o scraping da página
      const status = await page.$eval(
        'span.status-certidao',
        (el) => el.textContent || '',
      ); // Garantindo que o retorno seja string
      const documentLink = await page.$eval(
        'a.certidao-link',
        (el) => el.href || '',
      ); // Garantindo que o retorno seja string

      if (!status || !documentLink) {
        throw new InternalServerErrorException(
          'Dados necessários não encontrados no site do órgão.',
        );
      }

      // Passo 4: Criar o conteúdo do PDF com os dados coletados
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

      // Retornar o buffer concatenado com o PDF gerado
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
        await browser.close(); // Garantindo que o navegador será fechado
      }
    }
  }
}
