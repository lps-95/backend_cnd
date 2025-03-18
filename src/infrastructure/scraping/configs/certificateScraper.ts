
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { chromium, type Browser, type Page } from 'playwright';
import { DEFAULT_PLAYWRIGHT_OPTIONS } from './orgaos.config';
import type { PrismaService } from 'src/infrastructure/database/prisma.service';

@Injectable()
export class CertificateScraper implements OnModuleInit, OnModuleDestroy {
  private browser: Browser | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    this.browser = await chromium.launch(DEFAULT_PLAYWRIGHT_OPTIONS);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.browser) await this.browser.close();
  }

  async scrapeCertificate(url: string): Promise<void> {
    if (!this.browser) {
      throw new Error('❌ Browser não inicializado.');
    }

    // Asseguramos que 'page' não será nulo com o operador de asserção (!)
    const page = (await this.browser.newPage()) as unknown as Page;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.setViewportSize({ width: 1280, height: 720 });
      console.log('✅ Página carregada.');

      // Exemplo de scraping: extrai o texto de cada linha da tabela
      const elements = await page.$$eval('table tr', (rows) =>
        rows.map((row) => row.textContent?.trim()),
      );

      console.log('📄 Certificados extraídos:', elements);
    } catch (error) {
      console.error('❌ Erro ao extrair certificado:', error);
      throw new Error('Erro ao processar scraping.');
    } finally {
      // Fecha a página após o scraping
      await page.close();
    }
  }
}
