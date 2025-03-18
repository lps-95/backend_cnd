import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class TCUInidoneosScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpj: string,
    certificate: string,
  ): Promise<string> {
    console.log(`🌎 Acessando o site da TCU - Inidôneo: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // 1) Acessar URL
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada e resolução ajustada.');

    // 2) Decidir se o documento é CPF ou CNPJ pelo tamanho
    const docSanitizado = cnpj.replace(/\D/g, '');
    let isCpf = false;
    if (docSanitizado.length === 11) {
      isCpf = true;
      console.log('Documento é CPF.');
    } else if (docSanitizado.length === 14) {
      console.log('Documento é CNPJ.');
    } else {
      return 'Erro: Documento inválido (nem 11 dígitos nem 14).';
    }

    // 3) Decidir se "Inabilitado" ou "Inidôneo" (Tipo de relação)
    // Ex.: se 'certificate' incluir "inabilitado", marca #P3_TIPO_RELACAO_0
    // senão #P3_TIPO_RELACAO_1 (padrão "Inidôneo")
    let tipoRelacaoSelector = '#P3_TIPO_RELACAO_1'; // Inidôneo (default)
    if (certificate && typeof certificate === 'string') {
      if (certificate.toLowerCase().includes('inabilitado')) {
        tipoRelacaoSelector = '#P3_TIPO_RELACAO_0';
      }
    }

    // 3.1) Selecionar radio "Inabilitado" ou "Inidôneo"
    try {
      console.log(`🔘 Marcando tipo de relação: ${tipoRelacaoSelector}`);
      // Se .check() falhar, use clique no label:
      await page.click(`label[for="${tipoRelacaoSelector.replace('#', '')}"]`, {
        force: true,
      });
      await sleep(500);
    } catch (error) {
      console.warn(
        `⚠️ Erro ao selecionar radio Inabilitado/Inidôneo: ${error}`,
      );
    }

    // 4) Selecionar "CNPJ" ou "CPF"
    try {
      if (isCpf) {
        console.log('🔘 Marcando CPF (#P3_TIPO_1)');
        await page.click('label[for="P3_TIPO_1"]', { force: true });
      } else {
        console.log('🔘 Marcando CNPJ (#P3_TIPO_0)');
        await page.click('label[for="P3_TIPO_0"]', { force: true });
      }
      await sleep(500);
    } catch (error) {
      console.warn(`⚠️ Erro ao selecionar radio CPF/CNPJ: ${error}`);
      return 'Erro: Radio CPF/CNPJ não encontrado ou não clicável.';
    }

    // 5) Preencher o campo #P3_CNPJ_INI (mesmo se for CPF)
    const inputSelector = '#P3_CNPJ_INI';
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
          `Documento incorreto. Esperado: ${docSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir documento: ${error}`);
      return 'Erro: Campo de documento não encontrado ou preenchido incorretamente.';
    }

    // 6) Clicar no botão "Emitir"
    // ID: #B12005977244035393323 ou seletor CSS
    const emitirButtonSelector = '#B12005977244035393323';
    try {
      await page.waitForSelector(emitirButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Clicando no botão "Emitir"...');
    } catch (error) {
      console.warn(`⚠️ Botão "Emitir" não encontrado: ${error}`);
      return 'Erro: Botão "Emitir" não encontrado.';
    }

    // 7) Pasta fallback
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);

    // 8) Clicar e aguardar
    await page.click(emitirButtonSelector);
    console.log('⏳ Aguardando resultado...');
    await sleep(3000);

    // 9) Tentar fallback de screenshot
    const fallbackPath = path.resolve(
      screenshotDir,
      `${docSanitizado}_${Date.now()}_LicitantesInidoneos.png`,
    );
    try {
      await page.screenshot({ path: fallbackPath, fullPage: true });
      console.log(`✅ Screenshot salvo: ${fallbackPath}`);
    } catch (error) {
      console.warn(`⚠️ Erro ao tirar screenshot: ${error}`);
    }

    // Se houver download de PDF ou nova aba, adicione aqui a lógica
    /*
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }),
        page.click('#botaoBaixarPdf'), 
      ]);
      if (download) {
        const pdfPath = path.resolve(screenshotDir, `${docSanitizado}_${Date.now()}_Licitantes.pdf`);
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

