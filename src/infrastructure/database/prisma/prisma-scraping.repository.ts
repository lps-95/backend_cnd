import { ScraperFactory } from '@/infrastructure/scraping/factories/scraper.factory';
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { chromium, type Browser, type Page } from 'playwright';
import { DEFAULT_PLAYWRIGHT_OPTIONS } from 'src/infrastructure/scraping/configs/orgaos.config';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaScrapingRepository implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaScrapingRepository.name);
  private browser: Browser | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    // Inicializa o browser com as opções padrão definidas em DEFAULT_PLAYWRIGHT_OPTIONS.
    // Caso apareça erro relacionado a [Symbol.asyncDispose], verifique se "skipLibCheck" está ativado no tsconfig.json.
    this.browser = await chromium.launch(DEFAULT_PLAYWRIGHT_OPTIONS);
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
      // Cria uma nova página. Caso haja incompatibilidade de tipos, forçamos a conversão para Page.
      page = (await this.browser.newPage()) as unknown as Page;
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
