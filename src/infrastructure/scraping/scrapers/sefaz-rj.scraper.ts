import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class SefazRjScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, documento: string): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-RJ: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await page.setViewport({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // 🔹 Garantir que o CNPJ esteja no formato correto
    const cnpjSanitizado = documento.replace(/\D/g, '');

    // Inserir CNPJ
    const cnpjInputSelector = '#cnpj';
    try {
      await page.waitForSelector(cnpjInputSelector, { timeout: 5000 });

      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);

      await page.click(cnpjInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);

      await page.evaluate((selector) => {
        const input = document.querySelector(selector) as HTMLInputElement;
        if (input) input.value = '';
      }, cnpjInputSelector);
      await sleep(500);

      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }

      // 🔹 Verificar se o CNPJ foi digitado corretamente
      const valorDigitado = await page.$eval(
        cnpjInputSelector,
        (el) => (el as HTMLInputElement).value, // ✅ Correção do type assertion
      );
      console.log(`🔍 CNPJ final inserido: ${valorDigitado}`);

      if (valorDigitado !== cnpjSanitizado) {
        throw new Error(
          `CNPJ digitado incorretamente. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro: Campo CNPJ não encontrado ou preenchido incorretamente.';
    }

    // Clicar no botão "Consultar"
    const consultarButtonSelector = '#consultar';
    try {
      console.log('🔍 Clicando no botão "Consultar"...');
      await page.click(consultarButtonSelector);
    } catch (error) {
      console.warn(`⚠️ Botão "Consultar" não encontrado: ${error}`);
      return 'Erro: Botão "Consultar" não encontrado.';
    }

    // Aguardar resposta
    await sleep(5000);

    // 🔹 Verificar se a certidão foi gerada
    const certidaoSelector = '#certidaoGerada';
    try {
      await page.waitForSelector(certidaoSelector, { timeout: 3000 });
      console.log('✅ Certidão encontrada.');

      // Capturar screenshot da certidão APENAS se ela for encontrada
      const screenshotDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `${cnpjSanitizado}_${Date.now()}_Certidao_Sefaz_RJ.png`, // ✅ Correção do nome do arquivo
      );

      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`✅ Screenshot salvo: ${screenshotPath}`);

      return screenshotPath;
    } catch (error) {
      console.warn('⚠️ Certidão não encontrada.');
      return 'Erro: Certidão não encontrada.';
    }
  }
}

