import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveRecaptchaV2 } from '../solvers/recaptcha2captcha';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class PrefeituraCuritibaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(
      `🌎 Acessando o site da Prefeitura de Curitiba: ${this.config.url}`,
    );
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Página carregada! Ajustando visualização...');
    await page.setViewportSize({ width: 1280, height: 720 });

    // 1️⃣ Sanitizar CNPJ
    const cnpjSanitizado = cnpj.replace(/\D/g, '');

    // 2️⃣ Preencher campo de CNPJ
    try {
      await page.waitForSelector('#DocumentoCnpj', {
        state: 'visible',
        timeout: 5000,
      });
      await page.fill('#DocumentoCnpj', cnpjSanitizado);
      console.log(`[Prefeitura Curitiba] CNPJ preenchido: ${cnpjSanitizado}`);
    } catch (error) {
      throw new Error('[Prefeitura Curitiba] ❌ Erro ao preencher CNPJ.');
    }

    // 3️⃣ Resolver reCAPTCHA v2 (caso presente)
    try {
      const twoCaptchaApiKey = process.env.TWO_CAPTCHA_API_KEY || '';
      if (twoCaptchaApiKey) {
        console.log('🛑 Tentando resolver reCAPTCHA v2 via 2Captcha...');
        const siteKey = '6LcAXtUqAAAAAMGc74x-0Yqc1JgUYSF-oFlR5zwe';
        const recaptchaToken = await solveRecaptchaV2(
          twoCaptchaApiKey,
          siteKey,
          page.url(),
        );

        await page.evaluate((token) => {
          const recaptchaTextarea = document.getElementById(
            'g-recaptcha-response',
          ) as HTMLTextAreaElement;
          if (recaptchaTextarea) recaptchaTextarea.value = token;
        }, recaptchaToken);
        console.log('✅ Token reCAPTCHA injetado!');
        await sleep(1500);
      } else {
        console.warn(
          '⚠️ 2Captcha API Key não configurada. Pulando reCAPTCHA...',
        );
      }
    } catch (error) {
      console.warn(
        '[Prefeitura Curitiba] ⚠️ Erro ao resolver reCAPTCHA:',
        error,
      );
    }

    // 4️⃣ Clicar no botão "Gerar Certidão"
    try {
      await page.waitForSelector('#btnSolicitar', {
        state: 'visible',
        timeout: 5000,
      });
      await page.click('#btnSolicitar');
      console.log('[Prefeitura Curitiba] ✅ Botão "Gerar Certidão" clicado!');
    } catch (error) {
      throw new Error(
        '[Prefeitura Curitiba] ❌ Erro ao clicar no botão "Gerar Certidão".',
      );
    }

    // 5️⃣ Verifica se já existe certidão emitida e tenta visualizar
    const modalExistenteSelector = '#modalGerarEmitirCertidao';
    try {
      await page.waitForSelector(modalExistenteSelector, {
        state: 'visible',
        timeout: 3000,
      });
      console.log(
        'ℹ️ Certidão já emitida detectada. Clicando em "Visualizar Certidão Existente"...',
      );
      await page.click('#btnEmitirSegundaVia');
      await sleep(1000);
    } catch {
      console.log('ℹ️ Nenhuma certidão existente detectada. Prosseguindo...');
    }

    // 6️⃣ Esperar botão "Visualizar" e clicar
    try {
      await page.waitForSelector('.btn.btn-success[data-action="imprimir"]', {
        state: 'visible',
        timeout: 10000,
      });
      await page.click('.btn.btn-success[data-action="imprimir"]');
      console.log('[Prefeitura Curitiba] ✅ Botão "Visualizar" clicado!');
    } catch (error) {
      throw new Error(
        '[Prefeitura Curitiba] ❌ Erro ao clicar no botão "Visualizar".',
      );
    }

    // 7️⃣ Tentar baixar a certidão
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }),
        page.click(
          '.btn.btnEventoPmc.bootstrap4-dialog-button.btn-block:has-text("Baixar")',
        ),
      ]);
      const pdfPath = path.resolve(
        downloadDir,
        `${cnpjSanitizado}_${Date.now()}_Certidao_Curitiba.pdf`,
      );
      await download.saveAs(pdfPath);
      console.log(`✅ Certidão baixada com sucesso: ${pdfPath}`);
      return pdfPath;
    } catch (error) {
      throw new Error('[Prefeitura Curitiba] ❌ Erro ao baixar a certidão.');
    }
  }
}

