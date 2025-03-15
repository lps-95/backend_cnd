import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

export class SefazPrScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, document: string, certificate: string): Promise<string> {
    console.log('[SEFAZ-PR] Iniciando scraper. Documento:', document);

    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[SEFAZ-PR] Página carregada.');

    // Preenche o campo do documento, se aplicável
    await page.fill('#inputCNPJ', document);
    console.log('[SEFAZ-PR] Documento preenchido.');

    // Clica no botão de consulta
    await page.click('#btnConsultar');
    console.log('[SEFAZ-PR] Botão de consulta clicado.');

    // Aguarda a exibição dos resultados
    await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
    console.log('[SEFAZ-PR] Resultados encontrados.');

    const screenshotPath = `screenshots/sefaz-pr-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PR] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}
