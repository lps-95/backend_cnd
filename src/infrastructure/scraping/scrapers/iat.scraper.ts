import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class IatScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site do IAT: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await page.fill('#cnpj', cnpj);

    console.log('🚀 Efetuando pesquisa...');
    await page.click('input[type="submit"][value="Efetuar Pesquisa"]');
    await page.waitForSelector('#resultadoCertidao', {
      state: 'visible',
      timeout: 30000,
    });

    const screenshotPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_screenshot.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log('✅ Screenshot salvo:', screenshotPath);

    return screenshotPath;
  }
}
