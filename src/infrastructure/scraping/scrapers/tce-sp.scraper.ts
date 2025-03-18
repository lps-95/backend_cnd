import axios from 'axios';
import fs from 'fs-extra';
import path from 'path';
import { type Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class TceSpScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site do TCE-SP: ${this.config.url}`);

    // Abre o site
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });

    // Clica no link "Certidão de Apenados"
    const certidaoSelector = 'a[href="#/publicas/certificado"]';
    await page.waitForSelector(certidaoSelector, {
      state: 'attached',
      timeout: 15000,
    });
    await page.click(certidaoSelector, { force: true });
    console.log('✅ Link da certidão clicado.');

    // Aguarda o modal abrir e preenche o CNPJ
    const sanitizedCnpj = cnpj.replace(/\D/g, '');
    const cnpjSelector = '#cnpj';
    await page.waitForSelector(cnpjSelector, { timeout: 10000 });
    await page.fill(cnpjSelector, sanitizedCnpj);
    console.log(`✅ CNPJ inserido: ${sanitizedCnpj}`);

    // Clica no botão "Gerar Certidão"
    const gerarCertidaoSelector = 'input[value="Gerar Certidão"]';
    await page.waitForSelector(gerarCertidaoSelector, { timeout: 10000 });
    await page.click(gerarCertidaoSelector);
    console.log('🔍 Gerando certidão...');

    // 4) Resolver o CAPTCHA com 2Captcha
    const siteKey = '6Ld_pOMqAAAAALwtFL_hb67Q6GDDqk74HhoAW0ki';
    const captchaUrl = page.url();

    const captchaToken = await this.solveCaptcha2Captcha(siteKey, captchaUrl);
    if (!captchaToken) {
      throw new Error('Erro ao resolver CAPTCHA');
    }

    await page.evaluate((token) => {
      (
        document.getElementById('g-recaptcha-response') as HTMLTextAreaElement
      ).value = token;
    }, captchaToken);

    console.log('✅ CAPTCHA resolvido.');

    // 5) Espera a certidão ser gerada
    await sleep(10000);

    // 6) Captura o screenshot da certidão
    const resultadoSelector = 'div[ng-include*="certificado-resultado"]';
    await page.waitForSelector(resultadoSelector, { timeout: 15000 });

    const certDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(certDir);

    const screenshotPath = path.resolve(
      certDir,
      `${sanitizedCnpj}_${Date.now()}_Certidao_TCESP.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });

    console.log(`📸 Screenshot da certidão salvo em: ${screenshotPath}`);

    return screenshotPath;
  }

  private async solveCaptcha2Captcha(
    siteKey: string,
    url: string,
  ): Promise<string | null> {
    const apiKey = process.env.TWO_CAPTCHA_API_KEY;

    // Solicitação para resolver CAPTCHA
    const { data: request } = await axios.get(
      `https://2captcha.com/in.php?key=${apiKey}&method=userrecaptcha&googlekey=${siteKey}&pageurl=${url}`,
    );

    if (!request.includes('OK|')) return null;
    const requestId = request.split('|')[1];

    // Aguarda solução do CAPTCHA
    await sleep(20000);

    for (let i = 0; i < 10; i++) {
      const { data: response } = await axios.get(
        `https://2captcha.com/res.php?key=${apiKey}&action=get&id=${requestId}`,
      );

      if (response.includes('OK|')) {
        return response.split('|')[1];
      }

      await sleep(5000);
    }

    return null;
  }
}

