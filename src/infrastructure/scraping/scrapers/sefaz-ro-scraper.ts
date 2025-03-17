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

export class SefinRoScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpjOrUser: string | AuthenticatedUser,
  ): Promise<string> {
    console.log(`🌎 Acessando SEFIN-RO: ${this.config.url}`);

    // Extrai o documento (CNPJ ou CPF)
    const document =
      typeof cnpjOrUser === 'string'
        ? cnpjOrUser
        : cnpjOrUser.employees?.[0]?.company?.cnpj;
    if (!document) throw new Error('⚠️ Nenhum CNPJ encontrado.');

    console.log(`[SEFIN-RO] Documento extraído: ${document}`);

    // Acessa a página
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });

    // Selecionar o tipo de documento no <select>
    const documentType = document.length === 11 ? '2' : '3'; // 2 = CPF, 3 = CNPJ
    await page.selectOption('#tipoParametro', documentType);

    // Preenche o campo do CNPJ ou CPF
    const inputSelector = 'input[name="pCpf"]';
    await page.waitForSelector(inputSelector, {
      state: 'visible',
      timeout: 40000,
    });
    await page.fill(inputSelector, document);
    console.log(`[SEFIN-RO] Documento preenchido: ${document}`);

    // Resolve o CAPTCHA até ser validado corretamente
    let captchaSolution: string | null = null;
    while (!captchaSolution) {
      captchaSolution = await this.solveCaptcha(page);
      await page.fill('input[name="sefin_response"]', captchaSolution);
      console.log(`✅ Tentando CAPTCHA: "${captchaSolution}"`);

      // Clicar no botão "Enviar"
      await page.click('input[name="Submit2"]');

      // **Verificar se o CAPTCHA foi aceito**
      const isCaptchaValid = await this.verifyCaptchaSubmission(page);
      if (!isCaptchaValid) {
        console.log('❌ CAPTCHA inválido. Tentando novamente...');
        captchaSolution = null; // Força uma nova tentativa
      }
    }

    console.log('✅ CAPTCHA validado! Continuando o fluxo...');

    // Espera 5 segundos antes de tirar um screenshot da página
    await page.waitForTimeout(5000);
    await this.captureScreenshot(page, document);

    console.log('✅ Screenshot da página salvo.');

    // Aguarda a emissão da certidão e baixa o arquivo
    const certidaoPath = await this.downloadCertidao(page, document);

    return certidaoPath;
  }

  private async solveCaptcha(page: Page): Promise<string> {
    const captchaSelector = 'img[src^="data:image/png;base64,"]';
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

    // Envia para o 2Captcha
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

    // Aguarda a solução do CAPTCHA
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

  private async verifyCaptchaSubmission(page: Page): Promise<boolean> {
    try {
      await page.waitForTimeout(3000);

      // Verifica se o erro de CAPTCHA aparece na página
      const captchaError = await page.$('span.textfieldRequiredMsg');
      if (captchaError) {
        console.log('❌ CAPTCHA rejeitado pelo sistema.');
        return false;
      }

      console.log('✅ CAPTCHA aceito pelo sistema.');
      return true;
    } catch (error) {
      console.log('⚠️ Erro ao verificar a submissão do CAPTCHA:', error);
      return false;
    }
  }

  private async captureScreenshot(page: Page, document: string): Promise<void> {
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${document}_sefin-ro.png`,
    );

    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFIN-RO] Screenshot salvo em: ${screenshotPath}`);
  }

  private async downloadCertidao(
    page: Page,
    document: string,
  ): Promise<string> {
    console.log('[SEFIN-RO] Aguardando emissão da certidão...');
    const downloadPromise = page.waitForEvent('download');
    await page.click('img[alt="imprimir"]');
    const download: Download = await downloadPromise;

    const certidaoDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(certidaoDir);
    const certidaoPath = path.resolve(certidaoDir, `${document}_sefin-ro.pdf`);
    await download.saveAs(certidaoPath);

    console.log(`[SEFIN-RO] Certidão salva em: ${certidaoPath}`);
    return certidaoPath;
  }
}

