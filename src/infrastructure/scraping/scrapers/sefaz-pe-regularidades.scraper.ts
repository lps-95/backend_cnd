import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

export class SefazPeRegularidadeScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, document: string, certificate: string): Promise<string> {
    console.log('[SEFAZ-PE - Regularidade] Iniciando scraper. Documento:', document);

    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[SEFAZ-PE - Regularidade] Página carregada.');

    await page.fill('#inputCNPJ', document);
    console.log('[SEFAZ-PE - Regularidade] Documento preenchido.');

    await page.click('#btnConsultar');
    console.log('[SEFAZ-PE - Regularidade] Botão de consulta clicado.');

    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PE - Regularidade] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pe-regularidade-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PE - Regularidade] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}
