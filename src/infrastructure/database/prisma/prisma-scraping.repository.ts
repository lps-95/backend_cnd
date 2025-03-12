import { PrismaService } from '@/infrastructure/database/prisma.service';
import { ScraperFactory } from '@/infrastructure/scraping/scraper.factory';

import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';

@Injectable()
export class PrismaScrapingRepository implements OnModuleInit, OnModuleDestroy {
  private browser: Browser | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    this.browser = await puppeteer.launch({
      headless: false,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--incognito'],
    });
  }

  async onModuleDestroy() {
    if (this.browser) await this.browser.close();
  }

  async fetchCnd(userId: string, organ: string): Promise<string> {
    if (!this.browser) throw new Error('❌ Browser não inicializado.');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employees: { include: { company: true } } },
    });

    if (!user || !user.employees[0]?.company) {
      throw new Error('❌ Usuário sem empresa vinculada.');
    }

    const cnpj = user.employees[0].company.cnpj;
    const scraper = ScraperFactory.getScraper(organ);

    const page = await this.browser.newPage();
    return await scraper.execute(page, cnpj);
  }
}

