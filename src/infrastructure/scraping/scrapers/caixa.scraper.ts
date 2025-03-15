import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveCaptcha } from '../solvers/captcha-2captcha-solver';

export class CaixaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Caixa: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await this.fillCnpj(page, cnpj);

    console.log('🚀 Tentando resolver o CAPTCHA...');
    await this.solveCaptchaIfPresent(page);

    console.log('📩 Submetendo o formulário...');
    await this.clickSubmit(page);

    console.log('📜 Verificando se o botão da certidão está disponível...');
    await this.clickCertidaoButton(page);

    console.log('📸 Capturando a screenshot...');
    return await this.captureScreenshot(page, cnpj);
  }

  /** Preenche o campo de CNPJ */
  private async fillCnpj(page: Page, cnpj: string): Promise<void> {
    const cnpjInputSelector = '#mainForm\\:txtInscricao1';
    await page.waitForSelector(cnpjInputSelector, {
      state: 'visible',
      timeout: 20000,
    });
    await page.fill(cnpjInputSelector, cnpj);
  }

  /** Resolve o captcha se presente na página */
  private async solveCaptchaIfPresent(page: Page): Promise<void> {
    const captchaSelector = '#captchaImg_N2';
    const captchaInputSelector = '#mainForm\\:txtCaptcha';

    try {
      await page.waitForSelector(captchaSelector, {
        state: 'visible',
        timeout: 10000,
      });

      console.log('🛑 CAPTCHA detectado! Tentando resolver...');
      const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');
      await fs.ensureDir(path.dirname(captchaPath));

      const captchaElement = await page.$(captchaSelector);
      if (captchaElement) {
        await captchaElement.screenshot({ path: captchaPath });
        const captchaText = await solveCaptcha(captchaPath);
        console.log(`✅ CAPTCHA resolvido: "${captchaText}"`);
        await page.fill(captchaInputSelector, captchaText);
      }
    } catch {
      console.log('⚠️ Nenhum CAPTCHA detectado. Continuando sem resolver...');
    }
  }

  /** Clica no botão de submissão do formulário */
  private async clickSubmit(page: Page): Promise<void> {
    const submitButtonSelector = '#mainForm\\:btnConsultar';
    await page.waitForSelector(submitButtonSelector, {
      state: 'visible',
      timeout: 5000,
    });
    await page.click(submitButtonSelector);
    await page.waitForTimeout(3000);
  }

  /** Clica no botão para emitir a certidão, se disponível */
  private async clickCertidaoButton(page: Page): Promise<void> {
    const certidaoButtonSelector = '[id^="btnEmitidaCertidao_"]';
    try {
      await page.waitForSelector(certidaoButtonSelector, {
        state: 'visible',
        timeout: 30000,
      });
      console.log('✅ Botão de emissão da certidão encontrado! Clicando...');
      await page.click(certidaoButtonSelector);
    } catch {
      console.log('⚠️ Botão de emissão da certidão não encontrado.');
    }
    await page.waitForTimeout(3000);
  }

  /** Captura a tela e salva no diretório de certidões */
  private async captureScreenshot(page: Page, cnpj: string): Promise<string> {
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpj}_${Date.now()}_screenshot.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });

    console.log(`✅ Screenshot salva em: ${screenshotPath}`);
    return screenshotPath;
  }
}
