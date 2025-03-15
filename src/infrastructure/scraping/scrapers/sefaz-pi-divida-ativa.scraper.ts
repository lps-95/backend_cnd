import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

export class SefazPiDividaAtivaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, document: string, certificate: string): Promise<string> {
    console.log('[SEFAZ-PI - Dívida Ativa] Iniciando scraper. Documento:', document);

    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[SEFAZ-PI - Dívida Ativa] Página carregada.');

    await page.fill('#inputCNPJ', document);
    console.log('[SEFAZ-PI - Dívida Ativa] Documento preenchido.');

    await page.click('#btnConsultar');
    console.log('[SEFAZ-PI - Dívida Ativa] Botão de consulta clicado.');

    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PI - Dívida Ativa] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pi-divida-ativa-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PI - Dívida Ativa] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}
