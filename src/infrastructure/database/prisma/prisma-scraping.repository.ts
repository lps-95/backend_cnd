import { PrismaService } from '@/infrastructure/database/prisma.service';
import { DEFAULT_PUPPETEER_OPTIONS } from '@/infrastructure/scraping/configs/orgaos.config';
import { ScraperFactory } from '@/infrastructure/scraping/scraper.factory';
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import puppeteer, { Browser, Page } from 'puppeteer';

@Injectable()
export class PrismaScrapingRepository implements OnModuleInit, OnModuleDestroy {
  private browser: Browser | null = null;
  private readonly logger = new Logger(PrismaScrapingRepository.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    this.browser = await puppeteer.launch(DEFAULT_PUPPETEER_OPTIONS);
    this.logger.log('Browser iniciado com sucesso.');
  }

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
      this.logger.log('Browser fechado.');
    }
  }

  async fetchCnd(
    userId: string,
    organ: string,
    certificate: string,
  ): Promise<string> {
    if (!this.browser) throw new Error('❌ Browser não inicializado.');

    // Carrega o usuário com a relação employees e company
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employees: { include: { company: true } } },
    });

    if (!user || !user.employees?.[0]?.company) {
      throw new Error('❌ Usuário sem empresa vinculada.');
    }

    const cnpj = user.employees[0].company.cnpj;
    const scraper = ScraperFactory.getScraper(organ);

    let page: Page | null = null;
    try {
      page = await this.browser.newPage();
      this.logger.log(`Iniciando scraper para ${organ} com CNPJ ${cnpj}`);
      const certificatePath = await scraper.execute(page, cnpj, certificate);
      return certificatePath;
    } catch (error) {
      this.logger.error('Erro durante o scraping:', error);
      throw error;
    } finally {
      if (page) await page.close();
    }
  }
}
