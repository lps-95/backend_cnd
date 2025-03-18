import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class ControladoriaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(
      `🌎 Acessando site da Controladoria Geral da União: ${this.config.url}`,
    );
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await page.fill('#cpfCnpj', cnpj);

    const checkBoxSelector =
      'td[role="cell"] input[type="checkbox"][value="8"]';
    const checkbox = await page.$(checkBoxSelector);
    if (checkbox) {
      console.log('✅ Checkbox encontrado! Marcando...');
      await page.evaluate((el) => (el as HTMLInputElement).click(), checkbox);
      await page.waitForTimeout(1000);
    } else {
      console.warn('⚠️ Checkbox não encontrado, pode não ser necessário.');
    }

    console.log('🚀 Enviando formulário...');
    await page.click('#consultar');
    await page.waitForNavigation({
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });

    console.log('✅ Formulário enviado! Aguardando botão de impressão...');
    const printButtonSelector = 'button[id^="btnEmitidaCertidao_"]';
    await page.waitForSelector(printButtonSelector, {
      state: 'visible',
      timeout: 20000,
    });
    await page.click(printButtonSelector);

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
