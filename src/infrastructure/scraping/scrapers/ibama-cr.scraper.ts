import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveHCaptchaWith2Captcha } from '../solvers/captchaWith2.solve';

export class IbamaCRScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, document: string): Promise<string> {
    console.log(`🌎 Acessando IBAMA - CR: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 120000,
    });

    console.log('✅ Página carregada! Preenchendo CPF/CNPJ...');
    await page.fill('#num_cpf_cnpj', document);
    await page.click('#btnPesquisa');

    console.log('🔍 Detectando hCaptcha...');
    const captchaElement = await page.waitForSelector('div[data-sitekey]', {
      timeout: 10000,
    });
    if (!captchaElement)
      throw new Error('❌ hCaptcha não encontrado na página.');

    const sitekey = await captchaElement.getAttribute('data-sitekey');
    if (!sitekey) throw new Error('❌ hCaptcha sitekey não encontrado.');

    console.log(`🔑 Resolvendo hCaptcha com sitekey: ${sitekey}`);
    const token = await solveHCaptchaWith2Captcha(this.config.url, sitekey);

    await page.evaluate((captchaToken) => {
      const captchaField = window.document.querySelector<HTMLTextAreaElement>(
        '[name="h-captcha-response"]',
      );
      if (captchaField) {
        captchaField.value = captchaToken;
        captchaField.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, token);

    console.log('✅ Token injetado! Submetendo...');
    await page.click('#btnPesquisa'); // Garante que o formulário seja reenviado

    try {
      await page.waitForNavigation({
        waitUntil: 'networkidle',
        timeout: 120000,
      });
    } catch {
      console.warn('⚠️ Timeout ao aguardar resposta. Continuando...');
    }

    const screenshotPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${document}_${Date.now()}_screenshot.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log('✅ Screenshot salvo:', screenshotPath);

    return screenshotPath;
  }
}

