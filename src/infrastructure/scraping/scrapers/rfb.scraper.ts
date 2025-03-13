import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

// Função auxiliar para pausar a execução.
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class RfbScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, documento: string): Promise<string> {
    console.log(`🌎 Acessando a Receita Federal: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await page.setViewport({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // 1) Inserir CNPJ
    const cnpjInputSelector = '#NI';
    try {
      await page.waitForSelector(cnpjInputSelector, { timeout: 5000 });

      const cnpjSanitizado = documento.replace(/\D/g, ''); // Apenas números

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

      let valorDigitado = await page.$eval(
        cnpjInputSelector,
        (el: any) => el.value,
      );

      valorDigitado = valorDigitado.replace(/\D/g, '');

      console.log(`🔍 CNPJ final inserido (sem formatação): ${valorDigitado}`);

      if (valorDigitado !== cnpjSanitizado) {
        throw new Error(
          `CNPJ digitado incorretamente. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro: Campo CNPJ não encontrado ou preenchido incorretamente.';
    }

    // 2) Clicar no botão "Consultar"
    const consultarButtonSelector = '#validar';
    try {
      console.log('🔍 Clicando no botão "Consultar"...');
      await page.click(consultarButtonSelector);
    } catch (error) {
      console.warn(`⚠️ Botão "Consultar" não encontrado: ${error}`);
      return 'Erro: Botão "Consultar" não encontrado.';
    }

    // 3) Esperar 3 segundos para ver se o link da certidão aparece
    const certidaoLinkSelector = 'a[href*="certidao"]';
    await sleep(20000);

    const certidaoExiste = await page.$(certidaoLinkSelector);
    if (!certidaoExiste) {
      console.warn('⚠️ Certidão não encontrada. Capturando screenshot.');

      const screenshotDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `${documento.replace(/\D/g, '')}_${Date.now()}_Erro_Sem_Certidao.png`,
      );

      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`📸 Screenshot salvo: ${screenshotPath}`);

      return `Erro: Certidão não encontrada. Screenshot salvo em ${screenshotPath}`;
    }

    console.log('✅ Certidão encontrada, pronto para baixar.');
    return 'Certidão encontrada com sucesso!';
  }
}
