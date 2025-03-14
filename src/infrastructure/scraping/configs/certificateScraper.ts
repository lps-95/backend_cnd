import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { chromium, type Browser, type Page } from 'playwright';
import { DEFAULT_PLAYWRIGHT_OPTIONS } from './orgaos.config';

@Injectable()
export class CertificateScraper implements OnModuleInit, OnModuleDestroy {
  private browser: Browser | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    this.browser = await chromium.launch(DEFAULT_PLAYWRIGHT_OPTIONS);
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
      await page.setViewportSize({ width: 1280, height: 720 });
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
