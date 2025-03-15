import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveCloudflareTurnstile } from '../solvers/turnstile-solver';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function selectMatOption(
  page: Page,
  selectSelector: string,
  optionText: string,
): Promise<void> {
  // Open the Angular Material select
  await page.waitForSelector(selectSelector, {
    state: 'visible',
    timeout: 5000,
  });
  await page.click(selectSelector);
  // Wait for the option to appear and click it
  const optionLocator = page.locator(`mat-option:has-text("${optionText}")`);
  await optionLocator.waitFor({ state: 'visible', timeout: 5000 });
  await optionLocator.first().click();
  await sleep(500);
}

export class SefazDfScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpj: string,
    certificate: string,
  ): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-DF: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // Sanitiza o CNPJ
    const cnpjSanitizado = cnpj.replace(/\D/g, '');

    // 1) Expandir o painel “Emissão de Certidão”
    const emissaoCertidaoSelector =
      'mat-expansion-panel-header:has-text("Emissão de Certidão")';
    try {
      await page.waitForSelector(emissaoCertidaoSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Clicando no painel "Emissão de Certidão"...');
      await page.click(emissaoCertidaoSelector);
      await sleep(1000);
    } catch (error) {
      console.warn(
        `⚠️ Erro ao clicar no painel "Emissão de Certidão": ${error}`,
      );
      return 'Erro: Não foi possível abrir o painel de Emissão de Certidão.';
    }

    // 2) Selecionar "Pessoa Jurídica" clicando no label
    const radioPJLabelSelector = 'label[for="mat-radio-3-input"]';
    try {
      await page.waitForSelector(radioPJLabelSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔘 Selecionando radiobutton Pessoa Jurídica');
      await page.click(radioPJLabelSelector, { force: true });
      await sleep(1000);
    } catch (error) {
      console.warn(`⚠️ Erro ao selecionar Pessoa Jurídica: ${error}`);
      return 'Erro: Radio Pessoa Jurídica não encontrado.';
    }

    // 3) Preencher o campo #documento (CNPJ)
    const documentoSelector = '#documento';
    try {
      await page.waitForSelector(documentoSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);
      await page.fill(documentoSelector, '');
      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }
      const valorDigitado = await page.inputValue(documentoSelector);
      if (valorDigitado.replace(/\D/g, '') !== cnpjSanitizado) {
        throw new Error(
          `CNPJ digitado incorretamente. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro: Campo CNPJ não encontrado ou preenchido incorretamente.';
    }

    // 4) Selecionar Finalidade e Tipo de Certidão via Angular Material selects
    const finalidadeSelector = '#finalidade';
    const tipoCertidaoSelector = '#tipo-certidao';

    let tipoCertidao = 'Certidão de Débitos';
    if (certificate.includes('Dívida Ativa')) {
      tipoCertidao = 'Certidão da Dívida Ativa';
    }

    try {
      await selectMatOption(page, finalidadeSelector, 'Junto ao GDF');
      console.log('ℹ️ Finalidade "Junto ao GDF" selecionada.');
      await selectMatOption(page, tipoCertidaoSelector, tipoCertidao);
      console.log(`ℹ️ Tipo de certidão selecionada: ${tipoCertidao}`);
    } catch (error) {
      console.warn(
        '⚠️ Falha ao selecionar Finalidade ou Tipo de Certidão.',
        error,
      );
    }

    // 5) Resolver captcha Turnstile via 2Captcha
    try {
      const apiKey = process.env.TWO_CAPTCHA_API_KEY || '';
      if (!apiKey) {
        console.warn(
          '⚠️ 2Captcha API Key não configurada. Prosseguindo sem resolver captcha...',
        );
      } else {
        // Replace with the actual siteKey from the SEFAZ-DF page
        const siteKey = '0x4AAAAAAAaOvnbOLak1uio1';
        const pageUrl = page.url();
        console.log('🛑 Tentando resolver Turnstile via 2Captcha...');
        const turnstileToken = await solveCloudflareTurnstile(
          apiKey,
          siteKey,
          pageUrl,
        );
        await page.evaluate((token: string) => {
          const turnstileInput = document.querySelector(
            'input[name="cf-turnstile-response"]',
          ) as HTMLInputElement;
          if (turnstileInput) {
            turnstileInput.value = token;
          }
        }, turnstileToken);
        console.log('✅ Token Turnstile injetado!');
        await sleep(1500); // Delay para que o token seja processado
      }
    } catch (error) {
      console.warn(
        '⚠️ Captcha Turnstile não resolvido ou não encontrado.',
        error,
      );
    }

    // 6) Clicar em "Gerar PDF" e aguardar o download
    const gerarPdfSelector = 'button:has-text("Gerar PDF")';
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);
    try {
      await page.waitForSelector(gerarPdfSelector, {
        state: 'visible',
        timeout: 10000,
      });
      console.log('🔍 Clicando no botão "Gerar PDF"...');

      // First, try to wait for a download event
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 30000 }).catch(() => null),
        page.click(gerarPdfSelector),
      ]);

      if (download) {
        const pdfPath = path.resolve(
          downloadDir,
          `${cnpjSanitizado}_${Date.now()}_${tipoCertidao.replace(/\s+/g, '_')}.pdf`,
        );
        await download.saveAs(pdfPath);
        console.log(`✅ Certidão baixada com sucesso: ${pdfPath}`);
        return pdfPath;
      } else {
        // If no download event occurs, try waiting for a new page (popup)
        console.warn('⚠️ Download event não disparado, aguardando nova aba...');
        const newPage = await page
          .context()
          .waitForEvent('page', { timeout: 30000 });
        await newPage.waitForLoadState('domcontentloaded');
        const bodyText = await newPage.textContent('body');
        if (bodyText && bodyText.includes('Falha')) {
          throw new Error('Site exibiu mensagem de erro (Falha).');
        }
        // Optionally, take a screenshot as a fallback:
        const fallbackPath = path.resolve(
          downloadDir,
          `${cnpjSanitizado}_${Date.now()}_screenshot.png`,
        );
        await newPage.screenshot({ path: fallbackPath, fullPage: true });
        console.log(
          `✅ Certidão capturada via screenshot na nova aba: ${fallbackPath}`,
        );
        return fallbackPath;
      }
    } catch (error) {
      console.warn(
        `⚠️ Erro ao clicar em "Gerar PDF" ou download falhou: ${error}`,
      );
      return 'Erro: Certidão não encontrada ou falha ao gerar PDF.';
    }
  }
}

