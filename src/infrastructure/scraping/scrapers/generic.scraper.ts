import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class GenericScraper implements IScraper {
  constructor(private readonly config: any) {}

  async execute(page: Page, documento: string): Promise<string> {
    console.log(`🌎 Acessando ${this.config.name}: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // Ajusta resolução para evitar erros de renderização
    await page.setViewport({ width: 1280, height: 720 });

    // Seleciona o campo correto de entrada (CNPJ ou CPF)
    const inputSelector =
      this.config.selectors.cnpjInput || this.config.selectors.cpfInput;
    if (!inputSelector) {
      throw new Error(
        `❌ Nenhum campo de entrada definido para ${this.config.name}`,
      );
    }

    try {
      await page.waitForSelector(inputSelector, { timeout: 5000 });
      const docSanitizado = documento.replace(/\D/g, ''); // Remove formatação
      await page.type(inputSelector, docSanitizado, { delay: 100 });

      console.log(
        `✍️ Inserindo ${documento.length === 14 ? 'CNPJ' : 'CPF'}: ${docSanitizado}`,
      );

      // Clica no botão de consulta
      await page.click(this.config.selectors.submitButton);
    } catch (error) {
      console.error(`⚠️ Erro ao inserir documento: ${error}`);
      return 'Erro ao inserir documento.';
    }

    // Espera resposta
    await sleep(3000);

    // Captura certidão (se disponível)
    if (this.config.selectors.certidaoLink) {
      try {
        const certidaoUrl = await page.$eval(
          this.config.selectors.certidaoLink,
          (el: any) => el.href,
        );
        console.log(`📄 Certidão disponível: ${certidaoUrl}`);
        return certidaoUrl;
      } catch (error) {
        console.warn('⚠️ Certidão não encontrada, capturando screenshot...');
      }
    }

    // Tira print se não conseguir baixar
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${documento}_${Date.now()}_erro.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });

    return `Erro ao obter certidão, screenshot salvo em ${screenshotPath}`;
  }
}

