import { solveCaptcha } from '@/infrastructure/scraping/solvers/captcha-2captcha-solver';
import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

export class CaixaScraper implements IScraper {
  // URL injected via constructor
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Accessing Caixa site at: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Page loaded! Filling in CNPJ...');
    await page.waitForSelector('#mainForm\\:txtInscricao1', { timeout: 20000 });
    await page.type('#mainForm\\:txtInscricao1', cnpj);

    // Solve captcha if present
    const captchaSelector = '#captchaImg_N2';
    const captchaInputSelector = '#mainForm\\:txtCaptcha';
    try {
      await page.waitForSelector(captchaSelector, { timeout: 10000 });
      console.log('🛑 Captcha detected! Trying to solve...');
      const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');
      await fs.ensureDir(path.dirname(captchaPath));
      const captchaElement = await page.$(captchaSelector);
      if (captchaElement) {
        await captchaElement.screenshot({ path: captchaPath });
        const captchaText = await solveCaptcha(captchaPath);
        console.log(`✅ Captcha solved: "${captchaText}"`);
        await page.type(captchaInputSelector, captchaText);
      }
    } catch (error) {
      console.warn('⚠️ No captcha detected. Continuing without solving...');
    }

    console.log('🚀 Submitting form...');
    await page.click('#mainForm\\:btnConsultar');

    // Wait for the certificate emission button as confirmation
    const certidaoButtonSelector = '[id^="btnEmitidaCertidao_"]';
    try {
      await page.waitForSelector(certidaoButtonSelector, { timeout: 30000 });
      console.log('✅ Certificate button found! Clicking...');
      await page.click(certidaoButtonSelector);
    } catch (error) {
      console.warn('⚠️ Certificate button not found after form submission.');
    }

    // Small delay to ensure the page is fully loaded
    await new Promise((res) => setTimeout(res, 3000));

    // Capture screenshot of the result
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
