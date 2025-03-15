import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

export class SefazPiEstadualScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, document: string, certificate: string): Promise<string> {
    console.log('[SEFAZ-PI - Estadual] Iniciando scraper. Documento:', document);

    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[SEFAZ-PI - Estadual] Página carregada.');

    await page.fill('#inputCNPJ', document);
    console.log('[SEFAZ-PI - Estadual] Documento preenchido.');

    await page.click('#btnConsultar');
    console.log('[SEFAZ-PI - Estadual] Botão de consulta clicado.');

    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PI - Estadual] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pi-estadual-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PI - Estadual] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}
