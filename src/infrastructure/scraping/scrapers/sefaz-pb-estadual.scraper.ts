import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

export class SefazPbEstadualScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, document: string, certificate: string): Promise<string> {
    console.log('[SEFAZ-PB - Estadual] Iniciando scraper. Documento:', document);

    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[SEFAZ-PB - Estadual] Página carregada.');

    await page.fill('#inputCNPJ', document);
    console.log('[SEFAZ-PB - Estadual] Documento preenchido.');

    await page.click('#btnConsultar');
    console.log('[SEFAZ-PB - Estadual] Botão de consulta clicado.');

    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PB - Estadual] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pb-estadual-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PB - Estadual] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}
