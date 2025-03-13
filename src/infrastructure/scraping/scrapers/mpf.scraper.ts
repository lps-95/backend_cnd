// src/infrastructure/scraping/scrapers/mpf.scraper.ts

import { env } from '@/config/env';
import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';
import { solveRecaptchaV2 } from '../solvers/recaptcha2captcha';

// Função auxiliar para pausar a execução.
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class MpfScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(
    page: Page,
    documento: string, // Pode ser CPF (11 dígitos) ou CNPJ (14 dígitos)
    certificate: string = 'Certidão Negativa',
  ): Promise<string> {
    console.log(`🌎 Acessando o site do MPF em: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // 1) Clicar no botão "Emitir Certidão"
    const emitirButtonSelector = '#botaoEmitir';
    try {
      await page.waitForSelector(emitirButtonSelector, { timeout: 5000 });
      console.log(
        `✅ Elemento ${emitirButtonSelector} encontrado. Clicando...`,
      );
      await page.click(emitirButtonSelector);
    } catch (error) {
      console.warn(
        `❌ Elemento ${emitirButtonSelector} não encontrado. Tentando seletor alternativo...`,
      );
      const [alternativeButton] = await (page as any).$x(
        "//button[contains(., 'Emitir Certidão')]",
      );
      if (alternativeButton) {
        console.log(
          "✅ Botão alternativo 'Emitir Certidão' encontrado. Clicando...",
        );
        await alternativeButton.click();
      } else {
        console.warn(
          "ℹ️ Botão 'Emitir Certidão' não encontrado. Verifique se o layout mudou.",
        );
      }
    }

    // 2) Verificar se o documento é CPF ou CNPJ conforme o JWT.
    const documentoSanitizado = documento.replace(/\D/g, '');
    const isCpf = documentoSanitizado.length === 11;
    if (isCpf) {
      const pfRadioSelector = 'input[value="F"]';
      try {
        console.log('ℹ️ Marcando Pessoa Física conforme JWT...');
        await page.waitForSelector(pfRadioSelector, { timeout: 3000 });
        await page.click(pfRadioSelector);
      } catch (error) {
        console.warn(
          '⚠️ Não foi possível marcar Pessoa Física. Verifique se o botão existe ou se o layout mudou.',
        );
      }
    } else {
      const pjRadioSelector = 'input[value="J"]';
      try {
        console.log('ℹ️ Marcando Pessoa Jurídica conforme JWT...');
        await page.waitForSelector(pjRadioSelector, { timeout: 3000 });
        await page.click(pjRadioSelector);
      } catch (error) {
        console.warn(
          '⚠️ Não foi possível marcar Pessoa Jurídica. Verifique se o botão existe ou se o layout mudou.',
        );
      }
    }

    // 3) Preencher o campo de documento.
    // Se for CNPJ, tenta usar "#cnpj", caso contrário utiliza "#cpf".
    let documentInputSelector = '#cpf';
    if (!isCpf) {
      try {
        await page.waitForSelector('#cnpj', { timeout: 3000 });
        documentInputSelector = '#cnpj';
        console.log('ℹ️ Utilizando campo CNPJ: #cnpj');
      } catch {
        console.warn('⚠️ Campo CNPJ não encontrado, usando campo CPF.');
      }
    }
    try {
      await page.waitForSelector(documentInputSelector, { timeout: 5000 });
      console.log(
        `✍️ Limpando e preenchendo o campo ${documentInputSelector} com: ${documento}`,
      );
      await page.click(documentInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await page.type(documentInputSelector, documento);
    } catch (error) {
      console.warn(
        `⚠️ Não foi possível encontrar ou preencher o campo: ${documentInputSelector}.`,
      );
    }

    // 4) Resolver reCAPTCHA (se necessário)
    let existingToken = await page
      .$eval(
        '#g-recaptcha-response',
        (el) => (el as HTMLTextAreaElement).value || '',
      )
      .catch(() => '');

    if (existingToken && existingToken.trim() !== '') {
      console.log(`ℹ️ Token reCAPTCHA já presente: ${existingToken.trim()}`);
    } else {
      let sitekey: string | null = null;

      // Tenta encontrar a sitekey no elemento <div vc-recaptcha>
      try {
        sitekey = await page.$eval('div[vc-recaptcha]', (el) => {
          const raw = el.getAttribute('key') || '';
          return raw.replace(/^['"]|['"]$/g, '').trim();
        });
        if (sitekey) {
          console.log(`✅ Sitekey encontrada via vc-recaptcha: ${sitekey}`);
        }
      } catch {}

      // Se não achar, tenta .g-recaptcha
      if (!sitekey) {
        try {
          sitekey = await page.$eval('.g-recaptcha', (el) => {
            const raw = el.getAttribute('data-sitekey') || '';
            return raw.replace(/^['"]|['"]$/g, '').trim();
          });
          if (sitekey) {
            console.log(`✅ Sitekey encontrada via .g-recaptcha: ${sitekey}`);
          }
        } catch {
          console.warn(
            '⚠️ Elemento reCAPTCHA não encontrado. Prosseguindo sem resolver.',
          );
        }
      }

      if (sitekey) {
        const apiKey = env.TWO_CAPTCHA_API_KEY;
        if (!apiKey) {
          throw new Error('❌ Chave de API 2Captcha não configurada.');
        }

        const pageUrl = page.url();
        console.log('🛑 Solicitando resolução do reCAPTCHA via 2Captcha...');
        const token = await solveRecaptchaV2(apiKey, sitekey, pageUrl);
        console.log(`✅ reCAPTCHA resolvido! Token: ${token}`);

        // **Injetar token corretamente**
        try {
          await page.evaluate((tokenVal: string) => {
            const textarea = document.getElementById(
              'g-recaptcha-response',
            ) as HTMLTextAreaElement;
            if (textarea) {
              textarea.value = tokenVal;
              textarea.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }, token);
          console.log('✅ Token injetado no #g-recaptcha-response');
        } catch (error) {
          console.warn(
            `⚠️ Erro ao injetar token no #g-recaptcha-response: ${error}`,
          );
        }

        // // **Forçar clique no checkbox do reCAPTCHA dentro do iframe**
        // try {
        //   const iframeElement = await page.waitForSelector(
        //     'iframe[title="reCAPTCHA"]',
        //     { timeout: 5000 },
        //   );
        //   const iframe = await iframeElement?.contentFrame();
        //   if (!iframe)
        //     throw new Error(
        //       '❌ Não foi possível acessar o iframe do reCAPTCHA.',
        //     );

        //   console.log('🔘 Clicando no checkbox do reCAPTCHA...');
        //   await iframe.waitForSelector('#recaptcha-anchor', { timeout: 5000 });
        //   await iframe.click('#recaptcha-anchor');
        //   await sleep(2000);

        // Verificar se um desafio interativo foi acionado
        //   const challengeFrame = await page.$(
        //     'iframe[title="recaptcha challenge"]',
        //   );
        //   if (challengeFrame) {
        //     console.warn(
        //       '⚠️ Um desafio interativo foi detectado. Pode ser necessário resolvê-lo manualmente.',
        //     );
        //   }
        // } catch {
        //   console.warn('⚠️ Erro ao tentar clicar no checkbox do reCAPTCHA.');
        // }
      }
    }

    // 5) Clicar no botão "Consultar" para finalizar.
    const consultarButtonSelector =
      'button[ng-click="ctrl.consultaNome(formEmitirCertidao)"]';
    try {
      await page.click(consultarButtonSelector);
      console.log('🚀 Botão "Consultar" clicado. Aguardando resultado...');
    } catch (error) {
      console.warn(
        '⚠️ Não foi possível clicar no botão "Consultar". Verifique se o botão está desabilitado ou se o layout mudou.',
      );
    }

    // 6) Aguardar botão "Emitir" aparecer e clicar nele
    const emitirCertidaoButtonSelector = 'button.btn.btn-primary.ng-scope';
    try {
      console.log('⏳ Aguardando botão "Emitir" para gerar certidão...');
      await page.waitForSelector(emitirCertidaoButtonSelector, {
        timeout: 15000, // Aguardar até 15s caso demore para carregar
        visible: true, // Garante que o botão está visível antes de tentar clicar
      });

      console.log('✅ Botão "Emitir" encontrado. Clicando...');
      await page.click(emitirCertidaoButtonSelector);
      await sleep(3000); // Pequeno delay para evitar problemas de carregamento
    } catch (error) {
      console.warn(
        '⚠️ Botão "Emitir" não encontrado. Certifique-se de que a certidão foi gerada e o botão está visível.',
      );
    }

    // 6) Esperar o resultado final.
    await sleep(5000);

    // 7) Capturar screenshot final.
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${documento}_${Date.now()}_${certificate.replace(/\s+/g, '_')}.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salvo: ${screenshotPath}`);

    return screenshotPath;
  }
}

