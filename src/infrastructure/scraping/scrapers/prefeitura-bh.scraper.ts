import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class PrefeituraBhScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Prefeitura de BH: ${this.config.url}`);

    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });

    const sanitizedCnpj = cnpj.replace(/\D/g, '');

    // Seleciona o tipo "Quitação Plena Pessoa Jurídica"
    await page
      .getByRole('cell', {
        name: 'Quitação Plena Pessoa Jurídica',
        exact: true,
      })
      .locator('div')
      .nth(2)
      .click();
    console.log('✅ Selecionado: Quitação Plena Pessoa Jurídica');

    // Insere o CNPJ
    const cnpjSelector = 'input[name="meuForm\\:j_idt126"]';
    await page.waitForSelector(cnpjSelector, { timeout: 10000 });
    await page.fill(cnpjSelector, sanitizedCnpj);
    console.log(`✅ CNPJ inserido: ${sanitizedCnpj}`);

    // Clique correto no botão "Pesquisar"
    const popupPromise = page.waitForEvent('popup');
    await page.click('#meuForm\\:pesquisar');
    const popupPage = await popupPromise;

    await popupPage.waitForLoadState('domcontentloaded');
    console.log('✅ Nova janela aberta após pesquisa.');

    // Aguarda conteúdo carregar
    await popupPage.waitForTimeout(5000);

    // Captura screenshot da janela aberta
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);

    const screenshotPath = path.resolve(
      screenshotDir,
      `${sanitizedCnpj}_${Date.now()}_Certidao_PrefeituraBH.png`,
    );

    await popupPage.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 Screenshot salvo em: ${screenshotPath}`);

    // Retorna o caminho onde foi salvo o screenshot
    return screenshotPath;
  }
}
