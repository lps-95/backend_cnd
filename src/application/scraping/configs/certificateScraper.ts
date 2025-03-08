// src/scraping/certificateScraper.ts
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
  private browser: Browser | null = null;
  private page: Page | null = null;
  private config: CertificateScraperConfig;

  constructor(config: CertificateScraperConfig) {
    this.config = config;
  }

  async init(): Promise<void> {
    try {
      this.browser = await puppeteer.launch(DEFAULT_PUPPETEER_OPTIONS);
      this.page = await this.browser.newPage();
      Logger.log('Browser inicializado.');
    } catch (error) {
      Logger.error('Erro ao inicializar o browser:', error);
      throw error;
    }
  }

  async navigate(): Promise<void> {
    if (!this.page) throw new Error('Página não inicializada.');
    try {
      await this.page.goto(this.config.url, { waitUntil: 'networkidle2' });
      Logger.log(`Navegou até ${this.config.url}`);
    } catch (error) {
      Logger.error('Erro na navegação:', error);
      throw error;
    }
  }

  async extractCertificates(): Promise<any[]> {
    if (!this.page) throw new Error('Página não inicializada.');
    try {
      const certificates = await this.page.evaluate((selectors) => {
        const rows = Array.from(document.querySelectorAll(selectors.tableRows));
        return rows.map((row) => {
          const certificateNumber = row
            .querySelector(selectors.certificateNumber)
            ?.textContent?.trim();
          const issuedDate = row
            .querySelector(selectors.issuedDate)
            ?.textContent?.trim();
          const validUntil = row
            .querySelector(selectors.validUntil)
            ?.textContent?.trim();
          return { certificateNumber, issuedDate, validUntil };
        });
      }, this.config.selectors);
      Logger.log('Certidões extraídas.');
      return certificates;
    } catch (error) {
      Logger.error('Erro na extração:', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    try {
      if (this.browser) {
        await this.browser.close();
        Logger.log('Browser fechado.');
      }
    } catch (error) {
      Logger.error('Erro ao fechar o browser:', error);
      throw error;
    }
  }

  async scrapeCertificates(): Promise<any[]> {
    try {
      await this.init();
      await this.navigate();
      const certificates = await this.extractCertificates();
      return certificates;
    } catch (error) {
      Logger.error('Erro durante o scraping:', error);
      throw error;
    } finally {
      await this.close();
    }
  }
}
