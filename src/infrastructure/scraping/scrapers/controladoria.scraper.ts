// src/infrastructure/scraping/scrapers/controladoria.scraper.ts
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

export class ControladoriaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site da Controladoria Geral da União em: ${this.url}`);
    await page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await page.waitForSelector('#cpfCnpj', { timeout: 20000 });
    await page.type('#cpfCnpj', cnpj);

    const checkBoxSelector = 'td[role="cell"] input[type="checkbox"][value="8"]';
    try {
      await page.waitForSelector(checkBoxSelector, { timeout: 5000 });
      const checkbox = await page.$(checkBoxSelector);
      if (checkbox) {
        console.log('✅ Checkbox encontrado! Marcando...');
        await page.evaluate((el) => (el as HTMLInputElement).click(), checkbox);
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        console.warn('⚠️ Checkbox não encontrado, pode ser que não seja necessário.');
      }
    } catch (error) {
      console.warn('⚠️ Checkbox não foi encontrado dentro do tempo esperado.');
    }

    console.log('🚀 Submetendo formulário...');
    await page.click('#consultar');

    try {
      await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 });
    } catch (error) {
      console.error('⚠️ Timeout ao aguardar nova página. Tentando capturar resultado mesmo assim...');
    }

    console.log('✅ Formulário enviado! Aguardando botão de impressão...');
    const printButtonSelector = 'button[id^="btnEmitidaCertidao_"]'; // ajuste se necessário
    try {
      await page.waitForSelector(printButtonSelector, { timeout: 20000 });
      console.log('✅ Botão de impressão da certidão encontrado! Clicando...');
      await page.click(printButtonSelector);
    } catch (error) {
      console.error('❌ Erro: Botão de impressão da certidão não encontrado.');
      throw new Error('Erro ao encontrar o botão de impressão da certidão.');
    }

    await new Promise(resolve => setTimeout(resolve, 5000));
    const screenshotPath = path.resolve(__dirname, '../../../certidoes', `${cnpj}_${Date.now()}_screenshot.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log('✅ Screenshot salvo:', screenshotPath);
    return screenshotPath;
  }
}
