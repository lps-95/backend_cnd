import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class ControladoriaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site da Controladoria Geral da União em: ${this.url}`);
    await page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await page.waitForSelector('#cpfCnpj', { state: 'visible', timeout: 20000 });
    // Utilizamos fill para limpar e inserir o CNPJ
    await page.fill('#cpfCnpj', cnpj);

    const checkBoxSelector = 'td[role="cell"] input[type="checkbox"][value="8"]';
    try {
      await page.waitForSelector(checkBoxSelector, { state: 'visible', timeout: 5000 });
      const checkbox = await page.$(checkBoxSelector);
      if (checkbox) {
        console.log('✅ Checkbox encontrado! Marcando...');
        // Força o clique via evaluate
        await page.evaluate((el) => (el as HTMLInputElement).click(), checkbox);
        await page.waitForTimeout(1000);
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
    const printButtonSelector = 'button[id^="btnEmitidaCertidao_"]';
    try {
      await page.waitForSelector(printButtonSelector, { state: 'visible', timeout: 20000 });
      console.log('✅ Botão de impressão da certidão encontrado! Clicando...');
      await page.click(printButtonSelector);
    } catch (error) {
      console.error('❌ Erro: Botão de impressão da certidão não encontrado.');
      throw new Error('Erro ao encontrar o botão de impressão da certidão.');
    }

    await page.waitForTimeout(5000);
    const screenshotPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_screenshot.png`
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log('✅ Screenshot salvo:', screenshotPath);
    return screenshotPath;
  }
}
