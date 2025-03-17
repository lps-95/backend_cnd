import { env } from '@/config/env';
import axios from 'axios';
import dotenv from 'dotenv';
import fs from 'fs-extra';
import path from 'path';
import { Download, Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

dotenv.config();

interface AuthenticatedUser {
  employees: { company: { cnpj?: string } }[];
}

export class SefazRnScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpjOrUser: string | AuthenticatedUser,
  ): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-RN: ${this.config.url}`);

    const document =
      typeof cnpjOrUser === 'string'
        ? cnpjOrUser
        : cnpjOrUser.employees?.[0]?.company?.cnpj;
    if (!document) throw new Error('⚠️ Nenhum CNPJ encontrado.');

    console.log(`[SEFAZ-RN] Documento extraído: ${document}`);

    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });

    const inputSelector = '#identificacao';
    await page.waitForSelector(inputSelector, {
      state: 'visible',
      timeout: 40000,
    });
    await page.fill(inputSelector, document);
    console.log(`[SEFAZ-RN] Documento preenchido: ${document}`);

    const captchaSolution = await this.solveCaptcha(page);
    await page.fill('#captcha', captchaSolution);
    console.log(
      `✅ CAPTCHA preenchido com sucesso! Enviado: "${captchaSolution}"`,
    );

    console.log('[SEFAZ-RN] Aguardando emissão da certidão...');
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Emitir")');
    const download: Download = await downloadPromise;

    const certidaoDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(certidaoDir);
    const certidaoPath = path.resolve(certidaoDir, `${document}_sefaz-rn.pdf`);
    await download.saveAs(certidaoPath);
    console.log(`[SEFAZ-RN] Certidão salva em: ${certidaoPath}`);

    return certidaoPath; // Agora retornamos apenas a string
  }

  private async solveCaptcha(page: Page): Promise<string> {
    const captchaSelector = 'img[ng-src^="data:image"]';
    await page.waitForSelector(captchaSelector, {
      state: 'visible',
      timeout: 40000,
    });

    const captchaElement = await page.$(captchaSelector);
    if (!captchaElement) throw new Error('Elemento CAPTCHA não encontrado.');

    const captchaSrc = await captchaElement.getAttribute('src');
    if (!captchaSrc?.startsWith('data:image'))
      throw new Error('Erro ao capturar a imagem do CAPTCHA.');

    const base64Data = captchaSrc.split(',')[1];
    const formData = new URLSearchParams();
    formData.append('key', env.TWO_CAPTCHA_API_KEY || '');
    formData.append('method', 'base64');
    formData.append('body', base64Data);
    formData.append('json', '1');

    const uploadResponse = await axios.post(
      'http://2captcha.com/in.php',
      formData,
    );
    if (uploadResponse.data.status !== 1)
      throw new Error(`Erro ao enviar CAPTCHA: ${uploadResponse.data.request}`);

    const captchaId = uploadResponse.data.request;
    console.log(`✅ CAPTCHA enviado com sucesso! ID: ${captchaId}`);

    let captchaSolution = '';
    for (let attempt = 0; attempt < 20; attempt++) {
      await new Promise((res) => setTimeout(res, 5000));

      const res = await axios.get(
        `http://2captcha.com/res.php?key=${env.TWO_CAPTCHA_API_KEY}&action=get&id=${captchaId}&json=1`,
      );
      if (res.data.status === 1) {
        captchaSolution = res.data.request;
        break;
      } else if (res.data.request !== 'CAPCHA_NOT_READY') {
        throw new Error(`Erro na resolução do CAPTCHA: ${res.data.request}`);
      }
      console.log(
        `🔎 Aguardando solução do CAPTCHA... Tentativa ${attempt + 1}`,
      );
    }

    if (!captchaSolution)
      throw new Error('❌ Timeout ao aguardar solução do CAPTCHA.');
    return captchaSolution.toUpperCase();
  }

  private async captureScreenshot(
    page: Page,
    certidaoPath: string,
    document: string,
  ): Promise<string> {
    const context = await page.context().browser()!.newContext();
    const pdfPage = await context.newPage();
    await pdfPage.goto(`file://${certidaoPath}`, {
      waitUntil: 'load',
      timeout: 60000,
    });

    const screenshotPath = path.resolve(
      path.dirname(certidaoPath),
      `${document}_sefaz-rn.png`,
    );
    await pdfPage.screenshot({ path: screenshotPath, fullPage: true });

    await pdfPage.close();
    await context.close();
    return screenshotPath;
  }
}

