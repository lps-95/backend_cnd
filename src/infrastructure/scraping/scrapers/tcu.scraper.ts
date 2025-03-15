import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class TcuContas implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpj: string,
    certificate: string,
  ): Promise<string> {
    console.log(`🌎 Acessando o site da Caixa: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // 1) Acessar a URL
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada e resolução ajustada.');

    // 2) Determinar se o documento é CPF ou CNPJ
    const docSanitizado = cnpj.replace(/\D/g, '');
    let isCpf = false;
    if (docSanitizado.length === 11) {
      isCpf = true;
      console.log('Documento é CPF.');
    } else if (docSanitizado.length === 14) {
      console.log('Documento é CNPJ.');
    } else {
      return 'Erro: Documento inválido. Tamanho diferente de 11 (CPF) ou 14 (CNPJ).';
    }

    // 3) Selecionar o radio para "Contas julgadas irregulares" ou "com implicação eleitoral"
    // Se certificate não for string, usamos valor padrão
    const certValue =
      typeof certificate === 'string' && certificate
        ? certificate
        : 'contas julgadas irregulares';
    let finsEleitoraisSelector = '#P21_FINS_ELEITORAIS_0'; // valor padrão (N)
    if (certValue.toLowerCase().includes('eleitoral')) {
      finsEleitoraisSelector = '#P21_FINS_ELEITORAIS_1';
    }
    try {
      console.log(`🔘 Marcando: ${finsEleitoraisSelector}`);
      // Se o .check() não funcionar, tenta clicar no label correspondente
      await page.click(
        `label[for="${finsEleitoraisSelector.replace('#', '')}"]`,
        { force: true },
      );
      await sleep(500);
    } catch (error) {
      console.warn(
        `⚠️ Erro ao selecionar radio "Contas Irregulares": ${error}`,
      );
      // Continua mesmo se falhar essa parte
    }

    // 4) Selecionar "CNPJ" ou "CPF"
    try {
      if (isCpf) {
        console.log('🔘 Marcando CPF (#P21_TIPO_1)');
        await page.click('label[for="P21_TIPO_1"]', { force: true });
      } else {
        console.log('🔘 Marcando CNPJ (#P21_TIPO_0)');
        await page.click('label[for="P21_TIPO_0"]', { force: true });
      }
      await sleep(500);
    } catch (error) {
      console.warn(`⚠️ Erro ao selecionar radio CPF/CNPJ: ${error}`);
      return 'Erro: Radio CPF/CNPJ não encontrado ou não clicável.';
    }

    // 5) Preencher o campo de documento (#P21_CNPJ_CJI)
    const inputSelector = '#P21_CNPJ_CJI';
    try {
      await page.waitForSelector(inputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo documento: ${docSanitizado}`);
      await page.fill(inputSelector, '');
      for (const char of docSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }
      const valorDigitado = await page.inputValue(inputSelector);
      if (valorDigitado.replace(/\D/g, '') !== docSanitizado) {
        throw new Error(
          `Documento digitado incorretamente. Esperado: ${docSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir documento: ${error}`);
      return 'Erro: Campo de documento não encontrado ou preenchido incorretamente.';
    }

    // 6) Clicar no botão "Emitir"
    // Pode ser um botão com classes específicas ou ID
    const emitirSelector =
      'button.t-Button.t-Button--icon.t-Button--iconLeft.t-Button--hot';
    try {
      await page.waitForSelector(emitirSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Clicando no botão "Emitir"...');
    } catch (error) {
      console.warn(`⚠️ Botão "Emitir" não encontrado: ${error}`);
      return 'Erro: Botão "Emitir" não encontrado.';
    }

    // 7) Clicar no botão "Emitir"
    await page.click(emitirSelector);
    console.log('⏳ Aguardando resultado...');
    await sleep(3000); // Ajuste conforme necessário

    // 8) Como fallback, tirar screenshot da página final
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const fallbackPath = path.resolve(
      screenshotDir,
      `${docSanitizado}_${Date.now()}_TCU_Fallback.png`,
    );
    try {
      await page.screenshot({ path: fallbackPath, fullPage: true });
      console.log(`✅ Screenshot salvo: ${fallbackPath}`);
    } catch (error) {
      console.warn(`⚠️ Erro ao tirar screenshot: ${error}`);
    }

    // Se o site disponibilizar PDF via download, adicione a lógica aqui.
    // Exemplo comentado:
    /*
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }),
        page.click('#botaoBaixarPdf'),
      ]);
      if (download) {
        const pdfPath = path.resolve(screenshotDir, `${docSanitizado}_${Date.now()}_TCU.pdf`);
        await download.saveAs(pdfPath);
        return pdfPath;
      }
    } catch (error) {
      console.warn(`⚠️ Falha ao tentar baixar PDF: ${error}`);
    }
    */

    return fallbackPath;
  }
}

