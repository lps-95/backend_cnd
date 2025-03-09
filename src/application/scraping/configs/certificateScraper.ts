import { Certificate } from '@/domain/interfaces/scraping-result.interface';
import puppeteer, { Browser, Page } from 'puppeteer';
import { DEFAULT_PUPPETEER_OPTIONS } from './config';
import { Logger } from './logger';

export interface CertificateScraperConfig {
  url: string;
  selectors: {
    tableRows: string;
    certificateNumber: string;
    issuedDate: string;
    validUntil: string;
  };
}

export class CertificateScraper {
  private browser?: Browser;
  private page?: Page;
  private config: CertificateScraperConfig;

  constructor(config: CertificateScraperConfig) {
    this.config = config;
  }

  private async init(): Promise<void> {
    this.browser = await puppeteer.launch(DEFAULT_PUPPETEER_OPTIONS);
    this.page = await this.browser.newPage();
    Logger.log('Browser iniciado com sucesso.');
  }

  private async navigate(): Promise<void> {
    if (!this.page) throw new Error('Page não inicializada!');
    await this.page.goto(this.config.url, { waitUntil: 'networkidle2' });
    Logger.log(`Navegação concluída até ${this.config.url}`);
  }

  private async extract(): Promise<Certificate[]> {
    if (!this.page) throw new Error('Página não inicializada.');

    const certificates = await this.page.evaluate((selectors) => {
      return Array.from(document.querySelectorAll(selectors.tableRows)).map(
        (row) => ({
          certificateNumber:
            row
              .querySelector(selectors.certificateNumber)
              ?.textContent?.trim() || '',
          issuedDate:
            row.querySelector(selectors.issuedDate)?.textContent?.trim() || '',
          validUntil:
            row.querySelector(selectors.validUntil)?.textContent?.trim() || '',
        }),
      );
    }, this.config.selectors);

    Logger.log(`Extraídos ${certificates.length} certificados.`);
    return certificates;
  }

  private async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      Logger.log('Browser fechado.');
    }
  }

  async scrapeCertificates(): Promise<Certificate[]> {
    try {
      await this.init();
      await this.page!.goto(this.config.url, { waitUntil: 'networkidle2' });
      Logger.log(`Acesso bem-sucedido a ${this.config.url}`);
      return await this.extract();
    } catch (error) {
      Logger.error('Falha ao realizar scraping:', error);
      throw error;
    } finally {
      await this.close();
    }
  }
}
