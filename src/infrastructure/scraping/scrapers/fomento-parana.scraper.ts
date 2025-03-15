import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class FomentoParanaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site da Fomento Paraná: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // Aceita cookies se necessário
    const cookieButton = await page.$(
      'button[aria-label="Continuar e fechar"]',
    );
    if (cookieButton) {
      await cookieButton.click();
      await page.waitForTimeout(1000);
    }

    // Localiza o iframe correto
    const iframeSelector = 'iframe';
    await page.waitForSelector(iframeSelector, {
      state: 'attached',
      timeout: 15000,
    });
    const frames = page.frames();
    const targetFrame = frames.find((frame) =>
      frame.url().includes('certidaoNegativa.do?action=iniciarProcesso'),
    );
    if (!targetFrame) throw new Error('❌ iframe esperado não encontrado.');

    console.log('✅ iframe encontrado, acessando conteúdo...');
    await targetFrame.fill('#cpfCnpj', cnpj);

    console.log('🚀 Pesquisando certidão...');
    await targetFrame.click('#btnPesquisar');
    await targetFrame.waitForSelector('#resultadoCertidao', {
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
