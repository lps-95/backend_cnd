import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class RfbScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Receita Federal: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // 1) Inserir CNPJ
    const cnpjInputSelector = '#NI';
    const cnpjSanitizado = cnpj.replace(/\D/g, '');
    try {
      await page.waitForSelector(cnpjInputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);

      // Limpar o campo
      await page.click(cnpjInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);

      // Digitar caractere por caractere
      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }

      // Verificar se o CNPJ foi digitado corretamente (removendo qualquer formatação)
      let valorDigitado = await page.inputValue(cnpjInputSelector);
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
      await page.waitForSelector(consultarButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      await page.click(consultarButtonSelector);
    } catch (error) {
      console.warn(`⚠️ Botão "Consultar" não encontrado: ${error}`);
      return 'Erro: Botão "Consultar" não encontrado.';
    }

    // 3) Aguardar para verificar se o link da certidão aparece
    const certidaoLinkSelector = 'a[href*="certidao"]';
    await sleep(20000); // espera 20 segundos

    const certidaoExiste = await page.$(certidaoLinkSelector);
    if (!certidaoExiste) {
      console.warn('⚠️ Certidão não encontrada. Capturando screenshot.');
      const screenshotDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `${cnpjSanitizado}_${Date.now()}_Erro_Sem_Certidao.png`,
      );
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`📸 Screenshot salvo: ${screenshotPath}`);
      return `Erro: Certidão não encontrada. Screenshot salvo em ${screenshotPath}`;
    }

    console.log('✅ Certidão encontrada, pronto para baixar.');
    return 'Certidão encontrada com sucesso!';
  }
}
