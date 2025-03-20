import { env } from '@/config/env';
import axios from 'axios';
import dotenv from 'dotenv';
import fs from 'fs-extra';
import path from 'path';
import { fromPath as pdf2pic } from 'pdf2pic';
import { Download, Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

dotenv.config();

interface AuthenticatedUser {
  employees: { company: { cnpj?: string } }[];
}

export class SefazRrScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpj: string,
    certificate: string,
    documento?: string,
  ): Promise<string | Buffer> {
    console.log(`🌎 Acessando SEFAZ-RR: ${this.config.url}`);

    const document = documento || cnpj;
    if (!document) throw new Error('⚠️ Nenhum CNPJ encontrado.');

    console.log(`[SEFAZ-RR] Documento extraído: ${document}`);

    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });

    await page.getByText('Inscrição Estadual CPF CNPJ').click();
    await page.getByRole('radio').nth(2).check();

    await page.locator('#vCONTRIBUINTEDOCUMENTO').fill(document);
    console.log(`[SEFAZ-RR] Documento preenchido: ${document}`);

    await page.locator('#vRAZAOSOCIAL').fill('Empresa Teste');

    let captchaSolution: string | null = null;
    while (!captchaSolution) {
      captchaSolution = await this.solveCaptcha(page);
      await page.locator('[id="_cfield"]').fill(captchaSolution);
      console.log(`✅ Tentando CAPTCHA: "${captchaSolution}"`);

      await page.getByRole('button', { name: 'Confirmar' }).click();

      const isCaptchaValid = await this.verifyCaptchaSubmission(page);
      if (!isCaptchaValid) {
        console.log('❌ CAPTCHA inválido. Tentando novamente...');
        captchaSolution = null;
      }
    }

    console.log('✅ CAPTCHA validado! Continuando o fluxo...');

    console.log('🟡 Aguardando modal de confirmação...');
    await page.waitForSelector('#jsmsgbox_btnOk', { timeout: 60000 });
    await page.locator('#jsmsgbox_btnOk').click();
    console.log('✅ Botão de confirmação clicado!');

    console.log('📥 Aguardando download...');
    const downloadPromise = page.waitForEvent('download', { timeout: 60000 });
    const download: Download = await downloadPromise;

    const certidaoPath = await this.saveDownloadedFile(download, document);
    console.log(`[SEFAZ-RR] Certidão salva em: ${certidaoPath}`);

    // **Executar captura do print da certidão de forma separada**
    this.captureScreenshot(certidaoPath, document)
      .then((screenshotPath) =>
        console.log(`[SEFAZ-RR] Screenshot salvo em: ${screenshotPath}`),
      )
      .catch((error) => console.error('❌ Erro ao gerar screenshot:', error));

    return certidaoPath;
  }

  private async solveCaptcha(page: Page): Promise<string> {
    const captchaSelector = '#captchaImage img';
    await page.waitForSelector(captchaSelector, {
      state: 'visible',
      timeout: 40000,
    });

    const captchaElement = await page.$(captchaSelector);
    if (!captchaElement) throw new Error('Elemento CAPTCHA não encontrado.');

    const captchaSrc = await captchaElement.getAttribute('src');
    if (!captchaSrc) throw new Error('Erro ao capturar a URL do CAPTCHA.');

    const captchaBuffer = await axios.get(captchaSrc, {
      responseType: 'arraybuffer',
    });

    console.log('🔍 CAPTCHA baixado. Enviando para 2Captcha...');

    const formData = new URLSearchParams();
    formData.append('key', env.TWO_CAPTCHA_API_KEY || '');
    formData.append('method', 'base64');
    formData.append('body', captchaBuffer.data.toString('base64'));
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

    return captchaSolution;
  }

  private async verifyCaptchaSubmission(page: Page): Promise<boolean> {
    try {
      await page.waitForTimeout(3000);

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

  private async saveDownloadedFile(
    download: Download,
    document: string,
  ): Promise<string> {
    const certidaoDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(certidaoDir);
    const certidaoPath = path.resolve(certidaoDir, `${document}_sefaz-rr.pdf`);
    await download.saveAs(certidaoPath);
    console.log(`[SEFAZ-RR] Certidão salva em: ${certidaoPath}`);
    return certidaoPath;
  }

  private async captureScreenshot(
    certidaoPath: string,
    document: string,
  ): Promise<string> {
    const screenshotDir = path.resolve(
      __dirname,
      '../../../certidoes/screenshots',
    );
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${document}_sefaz-rr.png`,
    );

    console.log(`📸 Convertendo PDF para imagem usando pdf2pic...`);
    const converter = pdf2pic(certidaoPath, {
      density: 300, // Qualidade da imagem
      saveFilename: document,
      savePath: screenshotDir,
      format: 'png',
    });

    try {
      await converter(1); // Converte apenas a primeira página
      console.log(`✅ Screenshot salvo em: ${screenshotPath}`);
    } catch (error) {
      console.error('❌ Erro ao converter PDF para imagem:', error);
    }

    return screenshotPath;
  }
}
