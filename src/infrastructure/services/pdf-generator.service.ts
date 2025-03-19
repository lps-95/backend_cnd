import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { chromium, type Browser, type Page } from 'playwright';

@Injectable()
export class PdfGeneratorService {
  private browser!: Browser;

  // Inicializa o Playwright ao iniciar o serviço
  async init(): Promise<void> {
    try {
      this.browser = await chromium.launch({
        headless: true, // Executa sem UI
      });
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Erro ao iniciar o Playwright: ${error.message}`,
      );
    }
  }

  async generatePdf(url: string): Promise<Buffer> {
    try {
      if (!this.browser) {
        await this.init();
      }
      const page: Page = await this.browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
      });

      await page.close();
      return pdfBuffer;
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
