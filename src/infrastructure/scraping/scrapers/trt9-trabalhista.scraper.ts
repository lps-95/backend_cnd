// src/infrastructure/scraping/scrapers/trt9-trabalhista.scraper.ts
import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
import { solveRecaptchaV2 } from '../solvers/recaptcha2captcha';
import { env } from '@/config/env';
import { solveCaptcha } from '@/infrastructure/scraping/solvers/captcha-2captcha-solver';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class Trt9TrabalhistaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(
    page: Page,
    documento: string,
    certificate: string,
  ): Promise<string> {
    console.log(`🌎 Acessando TRT-9 (Certidão Trabalhista): ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada e resolução ajustada.');

    // Sanitiza o documento removendo caracteres não numéricos
    const docSanitizado = documento.replace(/\D/g, '');

    // Define qual radio deve ser marcado com base no tamanho do documento
    let radioLabelSelector = '';
    if (docSanitizado.length === 11) {
      console.log('Documento é CPF.');
      radioLabelSelector = 'mat-radio-button:has-text("CPF")';
    } else if (docSanitizado.length === 14) {
      console.log('Documento é Raiz do CNPJ.');
      radioLabelSelector = 'mat-radio-button:has-text("Raiz do CNPJ")';
    } else {
      console.log('Documento não é 11 nem 14 dígitos. Usando "Nome completo".');
      radioLabelSelector = 'mat-radio-button:has-text("Nome completo")';
    }

    try {
      // Verifica se o radio correspondente já está marcado; caso não, clica nele
      const radioInputLocator = page.locator(
        `${radioLabelSelector} input[type="radio"]`,
      );
      if (!(await radioInputLocator.isChecked())) {
        console.log(`🔘 Marcando radio: ${radioLabelSelector}`);
        await page.locator(radioLabelSelector).click({ force: true });
        await sleep(1000);
      } else {
        console.log(
          `ℹ️ Radio "${radioLabelSelector}" já está marcado. Prosseguindo...`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao selecionar radio: ${error}`);
      return 'Erro: Radio não encontrado ou não clicável.';
    }

    // Preenche o campo de documento – se for CNPJ (14 dígitos), utiliza somente a raiz (8 primeiros dígitos)
    let valueToFill = docSanitizado;
    if (docSanitizado.length === 14) {
      valueToFill = docSanitizado.substring(0, 8);
      console.log(`✍️ Utilizando raiz do CNPJ: ${valueToFill}`);
    } else {
      console.log(`✍️ Utilizando documento completo: ${valueToFill}`);
    }

    // Seleciona um input estável (não depende de ID, que pode mudar)
    const inputSelector = 'input[aria-label="CNPJ da parte"][matinput]';
    try {
      await page.waitForSelector(inputSelector, {
        state: 'visible',
        timeout: 10000,
      });
      // Remove atributos de máscara para evitar interferência
      await page.evaluate((selector) => {
        const input = document.querySelector(selector) as HTMLInputElement;
        if (input) {
          input.removeAttribute('onkeypress');
          input.removeAttribute('onkeydown');
          input.removeAttribute('onpaste');
          input.removeAttribute('onblur');
        }
      }, inputSelector);

      // Seta o valor diretamente para evitar problemas com a formatação automática
      await page.evaluate(
        ({ selector, value }) => {
          const input = document.querySelector(selector) as HTMLInputElement;
          if (input) {
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('blur', { bubbles: true }));
          }
        },
        { selector: inputSelector, value: valueToFill },
      );
      await sleep(500);
      const valorDigitado = await page.inputValue(inputSelector);
      if (valorDigitado.replace(/\D/g, '') !== valueToFill) {
        throw new Error(
          `Documento digitado incorretamente. Esperado: ${valueToFill}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir documento: ${error}`);
      return 'Erro: Campo de documento não encontrado ou preenchido incorretamente.';
    }

    // Resolver reCAPTCHA v2 (com imagens) via plugin ou fallback 2Captcha
    try {
      // Tenta usar o método nativo (disponível se o browser foi iniciado via playwright‑extra com o plugin configurado)
      if (typeof (page as any).solveRecaptchaV2 === 'function') {
        console.log('🛑 Tentando resolver reCAPTCHA via solveRecaptchas()...');
        await (page as any).solveRecaptchas();
        console.log('✅ reCAPTCHA resolvido via solveRecaptchas()!');
      } else {
        throw new Error('Método solveRecaptchas não disponível.');
      }
      await sleep(1500);
    } catch (error) {
      console.warn(
        `⚠️ Erro ao resolver reCAPTCHA via solveRecaptchas: ${error}`,
      );
      // Fallback: resolver via 2Captcha tradicional
      try {
        const twoCaptchaApiKey = env.TWO_CAPTCHA_API_KEY || '';
        if (!twoCaptchaApiKey) {
          console.warn(
            '⚠️ 2Captcha API Key não configurada. Prosseguindo sem resolver captcha...',
          );
        } else {
          const siteKey = '6LfKBdoZAAAAAHdbpMlkl1AGYyAhRCh0fEloWxmQ';
          const pageUrl = page.url();
          console.log(
            '🛑 Tentando resolver reCAPTCHA v2 via 2Captcha (fallback)...',
          );
          const recaptchaToken = await solveRecaptchaV2(
            twoCaptchaApiKey,
            siteKey,
            pageUrl,
          );
          await page.evaluate((token: string) => {
            const textarea = document.getElementById(
              'g-recaptcha-response-1',
            ) as HTMLTextAreaElement;
            if (textarea) {
              textarea.value = token;
            }
          }, recaptchaToken);
          console.log('✅ Token reCAPTCHA fallback injetado!');
          await sleep(1500);
        }
      } catch (fallbackError) {
        console.warn(`⚠️ Erro no fallback do reCAPTCHA: ${fallbackError}`);
      }
    }

    // Clicar no botão "Emitir" (ou "Consultar")
    const emitirSelector = 'button.mat-raised-button.mat-primary';
    try {
      await page.waitForSelector(emitirSelector, {
        state: 'visible',
        timeout: 10000,
      });
      console.log('🔍 Botão "Emitir" habilitado.');
      console.log('🚀 Clicando em "Emitir"...');
      await page.click(emitirSelector, { force: true });
    } catch (error) {
      console.warn(`⚠️ Erro ao clicar em "Emitir": ${error}`);
      return 'Erro: Não foi possível clicar no botão "Emitir".';
    }
    await sleep(3000);

    // Cria diretório para salvar o resultado
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    // Tenta capturar o resultado: se houver download, baixa; senão, tira screenshot
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }).catch(() => null),
      ]);
      if (download) {
        const pdfPath = path.resolve(
          downloadDir,
          `${docSanitizado}_${Date.now()}_TRT9.pdf`,
        );
        await download.saveAs(pdfPath);
        console.log(`✅ PDF baixado com sucesso: ${pdfPath}`);
        return pdfPath;
      } else {
        console.warn(
          '⚠️ Nenhum download disparado. Tirando screenshot da página...',
        );
        const fallbackPath = path.resolve(
          downloadDir,
          `${docSanitizado}_${Date.now()}_TRT9_Fallback.png`,
        );
        await page.screenshot({ path: fallbackPath, fullPage: true });
        return fallbackPath;
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao capturar resultado: ${error}`);
      const fallbackPath = path.resolve(
        downloadDir,
        `${docSanitizado}_${Date.now()}_TRT9_Fallback.png`,
      );
      await page.screenshot({ path: fallbackPath, fullPage: true });
      return fallbackPath;
    }
  }
}

