// src/infrastructure/scraping/scrapers/iat.scraper.ts
import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class IatScraper implements IScraper {
  // A URL é passada via construtor
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string, certificate?: string): Promise<string> {
    if (!certificate) {
      certificate = 'Certidão Negativa de Débitos Ambientais';
      console.warn('⚠️ Tipo de certidão não informado. Usando valor padrão:', certificate);
    }
    
    console.log(`🌎 Acessando site do IAT em: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // (continua o fluxo de preenchimento, clique, etc.)
    const cnpjSelector = '#cnpj';
    await page.waitForSelector(cnpjSelector, { timeout: 30000 });
    console.log(`✍️ Preenchendo CNPJ...`);
    await page.type(cnpjSelector, cnpj);

    const nomeSelector = '#nome';
    try {
      await page.waitForSelector(nomeSelector, { timeout: 5000 });
      console.log(`✍️ Preenchendo nome...`);
      await page.type(nomeSelector, 'Minha Empresa');
    } catch (error) {
      console.log('ℹ️ Campo #nome não encontrado ou não obrigatório. Prosseguindo...');
    }

    const pesquisarSelector = 'input[type="submit"][value="Efetuar Pesquisa"]';
    await page.waitForSelector(pesquisarSelector, { timeout: 20000 });
    console.log('🚀 Efetuando pesquisa...');
    await page.click(pesquisarSelector);

    try {
      await page.waitForSelector('#resultadoCertidao', { timeout: 30000 });
      console.log('✅ Resultado encontrado!');
    } catch (error) {
      console.warn('⚠️ Resultado não apareceu em 30s. Prosseguindo...');
    }

    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpj}_${Date.now()}_${certificate.replace(/\s+/g, '_')}.png`
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salvo: ${screenshotPath}`);

    return screenshotPath;
  }
}
