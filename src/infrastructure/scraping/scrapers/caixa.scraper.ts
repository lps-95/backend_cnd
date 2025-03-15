import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
import { solveCaptcha } from '../solvers/captcha-2captcha-solver';

export class CaixaScraper implements IScraper {
  // URL injetada via construtor
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Accessing Caixa site at: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Page loaded! Filling in CNPJ...');
    const cnpjInputSelector = '#mainForm\\:txtInscricao1';
    await page.waitForSelector(cnpjInputSelector, {
      state: 'visible',
      timeout: 20000,
    });
    // Preenche o campo com o CNPJ
    await page.fill(cnpjInputSelector, cnpj);

    // Solve captcha if present
    const captchaSelector = '#captchaImg_N2';
    const captchaInputSelector = '#mainForm\\:txtCaptcha';
    try {
      await page.waitForSelector(captchaSelector, {
        state: 'visible',
        timeout: 10000,
      });
      console.log('🛑 Captcha detected! Trying to solve...');
      const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');
      await fs.ensureDir(path.dirname(captchaPath));
      const captchaElement = await page.$(captchaSelector);
      if (captchaElement) {
        await captchaElement.screenshot({ path: captchaPath });
        const captchaText = await solveCaptcha(captchaPath);
        console.log(`✅ Captcha solved: "${captchaText}"`);
        await page.fill(captchaInputSelector, captchaText);
      }
    } catch (error) {
      console.warn('⚠️ No captcha detected. Continuing without solving...');
    }

    console.log('🚀 Submitting form...');
    const submitButtonSelector = '#mainForm\\:btnConsultar';
    await page.waitForSelector(submitButtonSelector, {
      state: 'visible',
      timeout: 5000,
    });
    await page.click(submitButtonSelector);

    // Aguarda um pouco para o botão de emissão de certidão aparecer
    await page.waitForTimeout(3000);

    const certidaoButtonSelector = '[id^="btnEmitidaCertidao_"]';
    try {
      await page.waitForSelector(certidaoButtonSelector, {
        state: 'visible',
        timeout: 30000,
      });
      console.log('✅ Certificate button found! Clicking...');
      await page.click(certidaoButtonSelector);
    } catch (error) {
      console.warn('⚠️ Certificate button not found after form submission.');
    }

    // Delay para garantir que a página esteja totalmente carregada
    await page.waitForTimeout(3000);

    // Captura screenshot da página inteira
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpj}_${Date.now()}_screenshot.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log('✅ Screenshot saved:', screenshotPath);

    return screenshotPath;
  }
}
