import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazRnScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, document: string): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-PR: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('[SEFAZ-PR] Página carregada.');

    // Preencher CPF/CNPJ
    await page.fill('#cpfCnpj', document);
    console.log('[SEFAZ-PR] Documento preenchido:', document);

    // Clicar no botão de consulta
    await page.click('#btnEmitirCertidao');
    console.log('[SEFAZ-PR] Botão "Emitir Certidão" clicado.');

    // Esperar o carregamento da certidão
    await page.waitForSelector('.certidaoResultado', { timeout: 60000 });
    console.log('[SEFAZ-PR] Certidão carregada.');

    // Tirar screenshot da certidão
    const screenshotPath = `screenshots/sefaz-pr-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PR] Screenshot salva: ${screenshotPath}`);

    return screenshotPath;
  }
}

