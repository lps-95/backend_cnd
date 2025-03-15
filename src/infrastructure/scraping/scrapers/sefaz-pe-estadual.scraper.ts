import { env } from '@/config/env';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import dotenv from 'dotenv';
import { fs } from 'fs-extra';
import { Page } from 'playwright';
import { ScraperConfig } from '../configs/orgaos.config';
import { IScraper } from '../interfaces/scraper.interface';

const prisma = new PrismaClient();
dotenv.config();

declare global {
  interface Window {
    grecaptcha?: {
      execute: () => void;
    };
  }
}

export class SefazPeEstadualScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  private extractTipoDocumento(document: string): string {
    const digits = document.replace(/\D/g, '');
    return digits.length === 14 ? '2' : digits.length === 11 ? '3' : '1';
  }

  private async solveCaptcha(): Promise<string> {
    console.log('🔍 Enviando CAPTCHA para resolução no 2Captcha...');
    const apiKey = env.TWO_CAPTCHA_API_KEY;
    if (!apiKey) {
      throw new Error('⚠️ Chave da API do 2Captcha não encontrada no .env');
    }

    const { data } = await axios.get('http://2captcha.com/in.php', {
      params: {
        key: apiKey,
        method: 'userrecaptcha',
        googlekey: '6LfCIhUUAAAAANrP4GUt1C2gkyqZv87fTFn1I1mP', // Chave correta do site SEFAZ-PE
        pageurl: this.config.url,
        json: 1,
      },
    });

    if (data.status !== 1) {
      throw new Error(`❌ Erro ao enviar CAPTCHA: ${data.request}`);
    }

    const requestId = data.request;
    console.log(`🔄 CAPTCHA enviado. ID: ${requestId}`);

    for (let i = 0; i < 30; i++) {
      await new Promise((res) => setTimeout(res, 5000));

      const { data: response } = await axios.get(
        'http://2captcha.com/res.php',
        {
          params: {
            key: apiKey,
            action: 'get',
            id: requestId,
            json: 1,
          },
        },
      );

      if (response.status === 1) {
        console.log('✅ CAPTCHA resolvido com sucesso!');
        return response.request;
      }
    }

    throw new Error('⏳ Tempo limite excedido para resolver o CAPTCHA.');
  }

  async execute(page: Page, documento: string): Promise<string> {
    console.log(`🌎 Acessando o site da SEFAZ-PE: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    console.log('[SEFAZ-PE - Estadual] Página carregada.');

    const tipoDocumentoValue = this.extractTipoDocumento(documento);

    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }),
      page.selectOption('select[name="CdTpDocIdnt"]', tipoDocumentoValue),
    ]);
    console.log(
      `[SEFAZ-PE - Estadual] Tipo de documento selecionado: ${tipoDocumentoValue}`,
    );
    console.log('[SEFAZ-PE - Estadual] Página recarregada após seleção.');

    await page.waitForSelector('input[name="NuDocIdntContribuinte"]', {
      timeout: 10000,
    });

    await page.evaluate(() => {
      const input = document.querySelector(
        'input[name="NuDocIdntContribuinte"]',
      ) as HTMLInputElement | null;
      if (input) {
        input.removeAttribute('disabled');
        input.removeAttribute('readonly');
      }
    });

    await page.evaluate(() => {
      const input = document.querySelector(
        'input[name="NuDocIdntContribuinte"]',
      ) as HTMLInputElement | null;
      if (input) {
        input.value = '';
      }
    });

    for (const char of documento) {
      await page.type('input[name="NuDocIdntContribuinte"]', char);
      await page.waitForTimeout(100);
    }

    await page.evaluate(() => {
      const input = document.querySelector(
        'input[name="NuDocIdntContribuinte"]',
      ) as HTMLInputElement | null;
      if (input) {
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    console.log('[SEFAZ-PE - Estadual] Documento preenchido corretamente.');

    const captchaToken = await this.solveCaptcha();

    await page.evaluate((token) => {
      const recaptchaResponse = document.querySelector(
        'textarea[name="g-recaptcha-response"]',
      ) as HTMLTextAreaElement | null;

      if (recaptchaResponse) {
        recaptchaResponse.value = token;
        recaptchaResponse.dispatchEvent(new Event('change', { bubbles: true }));
        recaptchaResponse.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, captchaToken);

    console.log('🛡️ CAPTCHA resolvido e inserido no formulário.');

    await page.waitForTimeout(3000);

    await page.waitForSelector('input#btt_emitir:not(:disabled)', {
      timeout: 15000,
    });
    await page.click('input#btt_emitir');
    console.log('[SEFAZ-PE - Estadual] Botão "Emitir Certidão" clicado.');

    // Tenta clicar no botão "Salvar documento (s)"
    try {
      console.log('💾 Tentando salvar o documento...');
      await page.waitForSelector('input[name="btt_pmu_acao_4"]', {
        timeout: 15000,
      });
      await page.click('input[name="btt_pmu_acao_4"]');

      // Aguarda um possível evento de download
      await page.waitForTimeout(5000);
      console.log('✅ Documento salvo com sucesso.');
    } catch (error) {
      console.log('❌ Falha ao salvar documento. Tentando visualizar...');

      // Clicar no botão de visualizar documento
      await page.waitForSelector('input[name="btt_pmu_acao_1"]', {
        timeout: 15000,
      });
      await page.click('input[name="btt_pmu_acao_1"]');

      console.log('📄 Tentando visualizar o documento...');
      await page.waitForTimeout(5000);

      const pages = await page.context().pages();
      const newPage = pages[pages.length - 1];

      // Aguarda a nova guia carregar
      await newPage.waitForLoadState('domcontentloaded', { timeout: 15000 });

      // Captura a screenshot
      const screenshotPath = `./screenshots/certidao_${Date.now()}.png`;
      await newPage.screenshot({ path: screenshotPath });

      console.log(`📸 Screenshot salva em: ${screenshotPath}`);

      // Salva no banco de dados
      await prisma.cndConsultation.updateMany({
        where: {
          /* condição para encontrar a consulta específica */
        },
        data: {
          status: 'FAILED',
          screenshot: fs.readFileSync(screenshotPath),
        },
      });

      return '[SEFAZ-PE - Estadual] Documento salvo via captura de tela.';
    }

    console.log('✅ Processo concluído!');
    return '[SEFAZ-PE - Estadual] Documento salvo com sucesso.';
  }
}
