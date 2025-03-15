import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazPiDividaAtivaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-PI- Divida Ativa: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 60000,
    });
    console.log('[SEFAZ-PI - Dívida Ativa] Página carregada.');

    await page.fill('#inputCNPJ', cnpj);
    console.log('[SEFAZ-PI - Dívida Ativa] Documento preenchido.');

    await page.click('#btnConsultar');
    console.log('[SEFAZ-PI - Dívida Ativa] Botão de consulta clicado.');

    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PI - Dívida Ativa] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pi-divida-ativa-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(
      `[SEFAZ-PI - Dívida Ativa] Screenshot tirado: ${screenshotPath}`,
    );

    return screenshotPath;
  }
}

