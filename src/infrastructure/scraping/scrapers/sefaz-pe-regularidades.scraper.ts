import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazPeRegularidadeScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-PE-Regularidades: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 60000,
    });
    console.log('[SEFAZ-PE - Regularidade] Página carregada.');

    await page.fill('#inputCNPJ', cnpj);
    console.log('[SEFAZ-PE - Regularidade] Documento preenchido.');

    await page.click('#btnConsultar');
    console.log('[SEFAZ-PE - Regularidade] Botão de consulta clicado.');

    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PE - Regularidade] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pe-regularidade-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(
      `[SEFAZ-PE - Regularidade] Screenshot tirado: ${screenshotPath}`,
    );

    return screenshotPath;
  }
}

