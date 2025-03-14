import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class SefazSpScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, documento: string): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-SP: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // Garantir que o CNPJ esteja no formato correto
    const cnpjSanitizado = documento.replace(/\D/g, '');

    // Inserir CNPJ
    const cnpjInputSelector = '#cnpj';
    try {
      await page.waitForSelector(cnpjInputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);

      // Limpa o campo
      await page.click(cnpjInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);
      await page.fill(cnpjInputSelector, '');
      await sleep(500);

      // Digita caractere por caractere
      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }

      // Verificar se o CNPJ foi digitado corretamente
      const valorDigitado = await page.inputValue(cnpjInputSelector);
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
      await page.waitForSelector(consultarButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      await page.click(consultarButtonSelector);
    } catch (error) {
      console.warn(`⚠️ Botão "Consultar" não encontrado: ${error}`);
      return 'Erro: Botão "Consultar" não encontrado.';
    }

    // Aguardar resposta
    await sleep(5000);

    // Verificar se a certidão foi gerada
    const certidaoSelector = '#certidaoGerada';
    try {
      await page.waitForSelector(certidaoSelector, {
        state: 'visible',
        timeout: 3000,
      });
      console.log('✅ Certidão encontrada.');

      // Capturar screenshot da certidão
      const screenshotDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `${cnpjSanitizado}_${Date.now()}_Certidao_Sefaz_SP.png`,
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

