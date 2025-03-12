import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import puppeteer, { type Browser, type Page } from 'puppeteer';

@Injectable()
export class CertificateScraper implements OnModuleInit, OnModuleDestroy {
  private browser: Browser | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    this.browser = await puppeteer.launch({
      headless: false,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-extensions',
        '--disable-infobars',
        '--disable-dev-shm-usage',
        '--disable-blink-features=AutomationControlled',
        '--disable-popup-blocking',
        '--incognito',
      ],
    });
  }

  async onModuleDestroy() {
    if (this.browser) await this.browser.close();
  }

  async scrapeCertificate(url: string): Promise<void> {
    if (!this.browser) throw new Error('❌ Browser não inicializado.');

    let page: Page | null = null;

    try {
      page = await this.browser.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

      console.log('✅ Página carregada.');

      // Exemplo de scraping de elementos
      const elements = await page.$$eval('table tr', (rows) =>
        rows.map((row) => row.textContent?.trim()),
      );

      console.log('📄 Certificados extraídos:', elements);
    } catch (error) {
      console.error('❌ Erro ao extrair certificado:', error);
      throw new Error('Erro ao processar scraping.');
    } finally {
      if (page) await page.close();
    }
  }
}
