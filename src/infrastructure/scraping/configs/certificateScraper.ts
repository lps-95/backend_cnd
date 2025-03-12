// src/infrastructure/scraping/configs/certificateScraper.ts

import { Certificate } from '@/domain/interfaces/scraping-result.interface';
import puppeteer, { Browser, Page } from 'puppeteer';
import { Logger } from './logger';
import { DEFAULT_PUPPETEER_OPTIONS } from './orgaos.config';

export interface CertificateScraperConfig {
  url: string;
  selectors: {
    cnpjInput?: string; // Opcional
    submitButton?: string; // Opcional
    resultArea?: string; // Opcional
    tableRows: string;
    certificateNumber: string;
    issuedDate: string;
    validUntil: string;
  };
  cnpj?: string; // Opcional, usado se for necessário preencher um formulário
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

  // Se o site utilizar formulário, preenche o CNPJ e submete
  private async fillFormAndSubmit(): Promise<void> {
    if (!this.page) throw new Error('Page não inicializada!');
    const { cnpjInput, submitButton } = this.config.selectors;
    if (cnpjInput && submitButton && this.config.cnpj) {
      await this.page.type(cnpjInput, this.config.cnpj);
      await Promise.all([
        this.page.click(submitButton),
        this.page.waitForNavigation({ waitUntil: 'networkidle2' }),
      ]);
      Logger.log(`Formulário preenchido com CNPJ: ${this.config.cnpj}`);
    }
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
      await this.navigate();
      await this.fillFormAndSubmit(); // Executa se os seletores do formulário estiverem definidos
      return await this.extract();
    } catch (error) {
      Logger.error('Falha ao realizar scraping:', error);
      throw error;
    } finally {
      await this.close();
    }
  }
}
