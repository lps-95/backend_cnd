import { PrismaService } from '@/infrastructure/database/prisma.service';
import { solveCaptcha } from '@/infrastructure/scraping/captcha-2captcha-solver';
import { SCRAPER_CONFIGS } from '@/infrastructure/scraping/configs/orgaos.config';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import fs from 'fs-extra';
import path from 'path';

// Use require para importar o Puppeteer
const puppeteer = require('puppeteer');

@Injectable()
export class PrismaScrapingRepository implements OnModuleInit, OnModuleDestroy {
  // Declaramos "browser" sem tipo específico (any) para evitar erros
  private browser: any;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    this.browser = await puppeteer.launch({
      headless: true, // ou true, conforme necessidade
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async fetchCnd(userId: string, organ: string): Promise<string> {
    // Busca usuário e empresa
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employees: { include: { company: true } } },
    });
    if (!user) throw new Error('Usuário não encontrado.');
    const employee = user.employees[0];
    if (!employee || !employee.company) {
      throw new Error('Usuário sem empresa vinculada.');
    }

    const cnpj = employee.company.cnpj;
    const orgaoConfig = SCRAPER_CONFIGS.find((o) => o.name === organ);
    if (!orgaoConfig) throw new Error(`Órgão "${organ}" não encontrado.`);

    let page: any = null;
    try {
      page = await this.browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.93 Safari/537.36',
      );

      console.log(`🌎 Acessando URL: ${orgaoConfig.url}`);
      await page.goto(orgaoConfig.url, {
        waitUntil: 'networkidle2',
        timeout: 60000,
      });

      console.log(
        `✅ Página carregada! Verificando campo CNPJ: ${orgaoConfig.selectors.cnpjInput}`,
      );
      await page.waitForSelector(orgaoConfig.selectors.cnpjInput ?? '', {
        timeout: 20000,
      });
      await page.type(orgaoConfig.selectors.cnpjInput ?? '', cnpj);
      console.log(`✅ CNPJ preenchido: ${cnpj}`);

      if (orgaoConfig.selectors.captcha) {
        console.log('🛑 Captcha encontrado! Tentando resolver com 2Captcha...');
        const captchaPath = path.resolve(
          __dirname,
          '../../../temp/captcha.png',
        );
        await fs.ensureDir(path.dirname(captchaPath));
        await page.waitForSelector(orgaoConfig.selectors.captcha, {
          timeout: 20000,
        });
        const captchaElement = await page.$(orgaoConfig.selectors.captcha);
        if (!captchaElement) {
          throw new Error(
            'Erro: Não foi possível encontrar a imagem do Captcha.',
          );
        }
        await captchaElement.screenshot({ path: captchaPath });
        const captchaText = await solveCaptcha(captchaPath);
        console.log(`✅ Captcha reconhecido: "${captchaText}"`);
        if (!captchaText || captchaText.length < 4) {
          throw new Error('Erro: O captcha reconhecido parece inválido.');
        }
        await page.type(orgaoConfig.selectors.captchaInput ?? '', captchaText);
      }

      console.log('🚀 Submetendo formulário...');
      try {
        await Promise.all([
          page.click(orgaoConfig.selectors.submitButton ?? ''),
          page.waitForSelector(orgaoConfig.selectors.certidaoLink ?? '', {
            timeout: 60000,
          }),
        ]);
        // Se o link for encontrado, gera um PDF da página
        const certidaoPath = path.resolve(
          __dirname,
          '../../../certidoes',
          `${cnpj}_${Date.now()}.pdf`,
        );
        await page.pdf({
          path: certidaoPath,
          format: 'A4',
          printBackground: true,
        });
        console.log('PDF gerado:', certidaoPath);

        const pdfBuffer = await fs.readFile(certidaoPath);
        const organRecord = await this.prisma.organ.findFirst({
          where: { name: organ },
        });
        const organId = organRecord ? organRecord.id : null;

        await this.prisma.cndConsultation.create({
          data: {
            company_id: employee.company.id,
            organ_id: organId,
            status: 'COMPLETED',
            result_url: null,
            pdf: pdfBuffer,
          },
        });

        return certidaoPath;
      } catch (pdfError) {
        console.log('⚠️ Certidão não encontrada. Gerando screenshot...');
        const certidoesDir = path.resolve(__dirname, '../../../certidoes');
        await fs.ensureDir(certidoesDir);
        const screenshotPath = path.join(
          certidoesDir,
          `${cnpj}_${Date.now()}_screenshot.png`,
        );
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log('Screenshot gerado:', screenshotPath);

        const screenshotBuffer = await fs.readFile(screenshotPath);
        const organRecord = await this.prisma.organ.findFirst({
          where: { name: organ },
        });
        const organId = organRecord ? organRecord.id : null;
        await this.prisma.cndConsultation.create({
          data: {
            company_id: employee.company.id,
            organ_id: organId,
            status: 'COMPLETED',
            result_url: null,
            pdf: screenshotBuffer,
          },
        });

        return screenshotPath;
      }
    } catch (error) {
      console.error('Erro durante o fluxo de consulta:', error);
      throw new Error('Erro ao processar a consulta da CND.');
    } finally {
      if (page) await page.close();
    }
  }
}

