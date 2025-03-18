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

export class SefazRsScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpjOrUser: string | AuthenticatedUser,
  ): Promise<Buffer> {
    console.log(`🌎 Acessando SEFAZ-RS: ${this.config.url}`);

    // Extrai o documento (CPF ou CNPJ)
    const document =
      typeof cnpjOrUser === 'string'
        ? cnpjOrUser
        : cnpjOrUser.employees?.[0]?.company?.cnpj;

    if (!document) throw new Error('⚠️ Nenhum CPF/CNPJ encontrado.');

    console.log(`[SEFAZ-RS] Documento extraído: ${document}`);

    // Acessar a página
    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 120000,
    });

    // Verifica se o documento é CPF ou CNPJ e preenche o campo correto
    if (document.length === 11) {
      console.log('📝 Preenchendo CPF...');
      await page.fill('input[name="campoCpf"]', document);
    } else if (document.length === 14) {
      console.log('📝 Preenchendo CNPJ...');
      await page.fill('input[name="campoCnpj"]', document);
    } else {
      throw new Error('❌ Documento inválido.');
    }

    // **Obtém a chave do reCAPTCHA**
    const recaptchaSiteKey = await this.getRecaptchaSiteKey(page);
    console.log(`🔑 reCAPTCHA sitekey encontrada: ${recaptchaSiteKey}`);

    // **Envia para o 2Captcha e aguarda a solução**
    const recaptchaToken = await this.solveRecaptcha(
      recaptchaSiteKey,
      this.config.url,
    );

    // **Define o token no formulário e continua o fluxo**
    await page.evaluate((token) => {
      const recaptchaElement =
        window.document.querySelector<HTMLTextAreaElement>(
          '#g-recaptcha-response',
        );
      if (recaptchaElement) {
        recaptchaElement.value = token;
        recaptchaElement.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, recaptchaToken);

    console.log('📌 Token de reCAPTCHA inserido.');

    // **Clicar no botão "Enviar"**
    await page.getByRole('button', { name: 'Enviar' }).click();

    // **Aguardar o download da certidão**
    console.log('📥 Aguardando download...');
    const downloadPromise = page.waitForEvent('download', { timeout: 60000 });
    const download: Download = await downloadPromise;

    // **Salvar a certidão**
    const certidaoPath = await this.saveDownloadedFile(download, document);
    console.log(`[SEFAZ-RS] Certidão salva em: ${certidaoPath}`);

    return fs.readFile(certidaoPath);
  }

  private async getRecaptchaSiteKey(page: Page): Promise<string> {
    return await page.evaluate(() => {
      const recaptchaElement = document.querySelector(
        '.g-recaptcha',
      ) as HTMLElement | null;
      return recaptchaElement
        ? recaptchaElement.getAttribute('data-sitekey') || ''
        : '';
    });
  }

  private async solveRecaptcha(
    siteKey: string,
    pageUrl: string,
  ): Promise<string> {
    console.log('🔍 Enviando reCAPTCHA para o 2Captcha...');

    const response = await axios.get('http://2captcha.com/in.php', {
      params: {
        key: env.TWO_CAPTCHA_API_KEY,
        method: 'userrecaptcha',
        googlekey: siteKey,
        pageurl: pageUrl, // <-- Passando a URL corretamente
        json: 1,
      },
    });

    if (response.data.status !== 1) {
      throw new Error(`❌ Erro ao enviar reCAPTCHA: ${response.data.request}`);
    }

    const requestId = response.data.request;
    console.log(`🕒 Aguardando solução do reCAPTCHA (ID: ${requestId})...`);

    let solvedCaptcha = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      await new Promise((res) => setTimeout(res, 5000));

      const checkResponse = await axios.get('http://2captcha.com/res.php', {
        params: {
          key: env.TWO_CAPTCHA_API_KEY,
          action: 'get',
          id: requestId,
          json: 1,
        },
      });

      if (checkResponse.data.status === 1) {
        solvedCaptcha = checkResponse.data.request;
        break;
      } else if (checkResponse.data.request !== 'CAPCHA_NOT_READY') {
        throw new Error(
          `❌ Erro ao resolver reCAPTCHA: ${checkResponse.data.request}`,
        );
      }
    }

    if (!solvedCaptcha) {
      throw new Error('❌ Timeout ao resolver reCAPTCHA.');
    }

    return solvedCaptcha;
  }

  private async saveDownloadedFile(
    download: Download,
    document: string,
  ): Promise<string> {
    const certidaoDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(certidaoDir);
    const certidaoPath = path.resolve(certidaoDir, `${document}_sefaz-rs.pdf`);
    await download.saveAs(certidaoPath);
    return certidaoPath;
  }
}

