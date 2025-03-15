import fs from 'fs-extra';
import path from 'path';
import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function selectMatOption(
  page: Page,
  selectSelector: string,
  optionText: string,
): Promise<void> {
  await page.waitForSelector(selectSelector, {
    state: 'visible',
    timeout: 5000,
  });
  await page.click(selectSelector);
  const optionLocator = page.locator(`mat-option:has-text("${optionText}")`);
  await optionLocator.waitFor({ state: 'visible', timeout: 5000 });
  await optionLocator.first().click();
  await sleep(500);
}

export class SefazEsScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-ES: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada e resolução ajustada.');

    // 1) Clicar em "Certidão Negativa de Débito" no menu
    const certidaoMenuSelector =
      'li.abreMenu[title="Certidão Negativa de Débito"] a';
    try {
      await page.waitForSelector(certidaoMenuSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Clicando no menu "Certidão Negativa de Débito"...');
      await page.click(certidaoMenuSelector);
      await sleep(1000);
    } catch (error) {
      console.warn(
        `⚠️ Erro ao clicar em "Certidão Negativa de Débito": ${error}`,
      );
      return 'Erro: Menu "Certidão Negativa de Débito" não encontrado ou inacessível.';
    }

    // 2) Preencher CPF/CNPJ
    const docSanitizado = cnpj.replace(/\D/g, '');
    const docInputSelector = '#numIdentificacao';
    try {
      await page.waitForSelector(docInputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CPF/CNPJ: ${docSanitizado}`);
      await page.fill(docInputSelector, '');
      for (const char of docSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }
      const valorDigitado = await page.inputValue(docInputSelector);
      if (valorDigitado.replace(/\D/g, '') !== docSanitizado) {
        throw new Error(
          `Documento incorreto. Esperado: ${docSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CPF/CNPJ: ${error}`);
      return 'Erro: Campo CPF/CNPJ não encontrado ou preenchido incorretamente.';
    }

    // 4) Clicar em "Emitir Certidão"
    const emitirButtonSelector = '#btn-emitir-certidao';
    try {
      await page.waitForSelector(emitirButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Clicando no botão "Emitir Certidão"...');
    } catch (error) {
      console.warn(`⚠️ Botão "Emitir Certidão" não encontrado: ${error}`);
      return 'Erro: Botão "Emitir Certidão" não encontrado.';
    }

    // 5) Lida com modal em vez de download/aba
    // Cria pasta de certidões
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    // Clica no botão e espera o modal
    await page.click(emitirButtonSelector);

    // 5.1) Aguarda aparecer o modal (exemplo: .modal ou .modal-dialog)
    const modalSelector = '.modal-dialog'; // Ajuste se o modal tiver outra classe
    try {
      console.log('📥 Aguardando modal com a certidão...');
      await page.waitForSelector(modalSelector, {
        state: 'visible',
        timeout: 10000,
      });
    } catch (error) {
      console.warn(`⚠️ Modal não apareceu: ${error}`);
      // Se não apareceu, talvez seja outra forma. Tirar screenshot da página
      const fallbackPath = path.resolve(
        downloadDir,
        `${docSanitizado}_${Date.now()}_Fallback_Sefaz_ES.png`,
      );
      await page.screenshot({ path: fallbackPath, fullPage: true });
      return 'Erro: Modal não apareceu após clicar em "Emitir Certidão".';
    }

    // 5.2) Verifica se dentro do modal há algum link ou iframe para PDF
    // Por exemplo, se houver <a href="algum.pdf">Baixar PDF</a>:
    const pdfLink = page.locator('.modal-dialog a[href$=".pdf"]');
    if ((await pdfLink.count()) > 0) {
      // Se existir link PDF, podemos fazer o download manual
      console.log('🔗 Link PDF encontrado no modal. Baixando manualmente...');
      const pdfUrl = await pdfLink.first().getAttribute('href');
      if (pdfUrl) {
        const pdfPath = path.resolve(
          downloadDir,
          `${docSanitizado}_${Date.now()}_Certidao_Sefaz_ES.pdf`,
        );
        // Baixar manual via request
        const pdfBuffer = await page.request
          .get(pdfUrl)
          .then((res) => res.body());
        await fs.writeFile(pdfPath, pdfBuffer);
        console.log(`✅ PDF baixado manualmente: ${pdfPath}`);
        return pdfPath;
      }
    }

    // 5.3) Se não houver link PDF, talvez haja um iframe com a certidão
    const iframeSelector = '.modal-dialog iframe';
    if ((await page.locator(iframeSelector).count()) > 0) {
      console.log(
        '🔎 Iframe encontrado dentro do modal. Tirando screenshot...',
      );
      const iframeHandle = await page.frameLocator(iframeSelector);
      const screenshotPath = path.resolve(
        downloadDir,
        `${docSanitizado}_${Date.now()}_Certidao_Sefaz_ES.png`,
      );
      await iframeHandle.locator('body').screenshot({ path: screenshotPath });
      console.log(`✅ Screenshot do iframe salva em: ${screenshotPath}`);
      return screenshotPath;
    }

    // 5.4) Caso não haja link nem iframe, tiramos screenshot do modal
    const fallbackModalPath = path.resolve(
      downloadDir,
      `${docSanitizado}_${Date.now()}_Modal_Sefaz_ES.png`,
    );
    await page.locator(modalSelector).screenshot({ path: fallbackModalPath });
    console.log(`✅ Screenshot do modal salva em: ${fallbackModalPath}`);

    return 'Erro: Certidão exibida em modal, mas não foi possível capturar PDF ou iframe.';
  }
}

