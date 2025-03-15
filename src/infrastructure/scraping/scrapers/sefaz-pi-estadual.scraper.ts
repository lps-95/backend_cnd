import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazPiEstadualScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, document: string): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-PI Estadual: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('[SEFAZ-PI] Página carregada.');

    // Sanitiza o CPF/CNPJ
    const documentSanitizado = document.replace(/\D/g, '');

    // Selecionar tipo de documento
    const tipoDoc = documentSanitizado.length === 14 ? 'CNPJ' : 'CPF';
    await page.selectOption('#tipoDocumento', { label: tipoDoc });
    console.log(`[SEFAZ-PI] Tipo selecionado: ${tipoDoc}`);

    // Preencher campo de documento
    await page.fill('#numeroDocumento', documentSanitizado);
    console.log('[SEFAZ-PI] Documento preenchido.');

    // Clicar no botão de pesquisa
    await page.click('#btnPesquisar');
    console.log('[SEFAZ-PI] Botão "Pesquisar" clicado.');

    await page.waitForTimeout(5000);

    // Captura um screenshot como fallback
    const screenshotPath = `screenshots/sefaz-pi-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salva: ${screenshotPath}`);

    return screenshotPath;
  }
}

