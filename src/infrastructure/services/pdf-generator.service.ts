import { Injectable, InternalServerErrorException } from '@nestjs/common';
import puppeteer, { type Browser, type Page } from 'puppeteer';

@Injectable()
export class PdfGeneratorService {
  private browser!: Browser;

  // Inicializa o Puppeteer ao iniciar o serviço
  async init(): Promise<void> {
    try {
      this.browser = await puppeteer.launch({ headless: true });
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Erro ao iniciar o Puppeteer: ${error.message}`,
      );
    }
  }

  async generatePdf(url: string): Promise<Buffer> {
    try {
      if (!this.browser) {
        await this.init();
      }
      const page: Page = await this.browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
      const pdfUint8Array = await page.pdf({
        format: 'A4',
        printBackground: true,
      });
      await page.close();
      return Buffer.from(pdfUint8Array); // Converte o Uint8Array para Buffer
    } catch (error) {
      throw new InternalServerErrorException(
        'Erro ao gerar PDF',
        (error as Error).message,
      );
    }
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }
}
