import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class TcePrScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da TCE-PR: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // 1) Acessar a página
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada e resolução ajustada.');

    // 2) Sanitizar o CNPJ
    const cnpjSanitizado = cnpj.replace(/\D/g, '');
    if (cnpjSanitizado.length !== 14) {
      return 'Erro: Documento inválido. Esperado 14 dígitos para CNPJ.';
    }

    // 3) Preencher o campo de CNPJ (#numero-cnpj)
    const cnpjSelector = '#numero-cnpj';
    try {
      await page.waitForSelector(cnpjSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);
      await page.fill(cnpjSelector, '');
      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }
      const valorDigitado = await page.inputValue(cnpjSelector);
      if (valorDigitado.replace(/\D/g, '') !== cnpjSanitizado) {
        throw new Error(
          `CNPJ incorreto. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro: Campo CNPJ não encontrado ou preenchido incorretamente.';
    }

    // 4) Clicar no botão "Consultar"
    // Observando o HTML:
    // <button ...><span> Consultar </span><span><i class="mdi-magnify" /></span></button>
    // Podemos localizar por :has-text("Consultar")
    try {
      const consultarButton = page.locator('button:has-text("Consultar")');
      await consultarButton.waitFor({ state: 'visible', timeout: 5000 });
      console.log('🔍 Clicando em "Consultar"...');
      await consultarButton.click();
    } catch (error) {
      console.warn(`⚠️ Botão "Consultar" não encontrado: ${error}`);
      return 'Erro: Botão "Consultar" não encontrado.';
    }

    // 5) Aguardar a lista de certidões aparecer
    // (Ajuste conforme o site. Talvez seja uma tabela ou algo com ID.)
    console.log('⏳ Aguardando resultado...');
    await sleep(3000);

    // 6) Clicar em "Baixar PDF"
    // Ex.: <button ...><span> Baixar PDF </span><span>...</span></button>
    // Selecionamos por :has-text("Baixar PDF")
    const baixarPdfButton = page.locator('button:has-text("Baixar PDF")');
    try {
      await baixarPdfButton.waitFor({ state: 'visible', timeout: 10000 });
      console.log('📄 Botão "Baixar PDF" encontrado. Tentando download...');
    } catch (error) {
      console.warn(`⚠️ Botão "Baixar PDF" não apareceu: ${error}`);
      // Fallback: tira screenshot e finaliza
      const fallbackNoPdfDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(fallbackNoPdfDir);
      const fallbackNoPdfPath = path.resolve(
        fallbackNoPdfDir,
        `${cnpjSanitizado}_${Date.now()}_TCE_PR_SemBotaoPDF.png`,
      );
      await page.screenshot({ path: fallbackNoPdfPath, fullPage: true });
      return 'Erro: Botão "Baixar PDF" não apareceu.';
    }

    // 7) Tentar capturar o download
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 30000 }).catch(() => null),
        baixarPdfButton.click(),
      ]);
      if (download) {
        // Salva o PDF
        const pdfPath = path.resolve(
          downloadDir,
          `${cnpjSanitizado}_${Date.now()}_Certidao_TCEPR.pdf`,
        );
        await download.saveAs(pdfPath);
        console.log(`✅ PDF baixado com sucesso: ${pdfPath}`);
        return pdfPath;
      } else {
        console.warn('⚠️ O download não disparou ao clicar em "Baixar PDF".');
        // Fallback: screenshot
        const fallbackPath = path.resolve(
          downloadDir,
          `${cnpjSanitizado}_${Date.now()}_TCEPR_Fallback.png`,
        );
        await page.screenshot({ path: fallbackPath, fullPage: true });
        return 'Erro: Não foi possível baixar o PDF.';
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao clicar em "Baixar PDF": ${error}`);
      return 'Erro: Falha ao baixar o PDF.';
    }
  }
}

