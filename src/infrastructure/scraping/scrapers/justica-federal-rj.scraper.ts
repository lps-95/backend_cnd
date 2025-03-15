import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class JusticaFederalRJScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpj: string,
    certificate: string,
  ): Promise<string> {
    if (!certificate) throw new Error('Tipo de certidão não informado.');

    console.log(
      `🌎 Acessando site da Justiça Federal do RJ em: ${this.config.url}`,
    );
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Página carregada! Selecionando o tipo de certidão...');
    await page.waitForSelector('input[name="tipoCertidao"]', {
      state: 'visible',
      timeout: 20000,
    });
    await page.click('input[name="tipoCertidao"]');
    await page.waitForTimeout(1000);

    const certificateNormalized = certificate.toLowerCase();
    const optionLocator = page.locator(
      `xpath=//button[contains(translate(text(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), "${certificateNormalized}")]`,
    );

    if ((await optionLocator.count()) === 0) {
      throw new Error(`❌ Opção "${certificate}" não encontrada no dropdown.`);
    }

    console.log(`✅ Opção "${certificate}" encontrada! Clicando...`);
    await optionLocator.first().click();
    await page.waitForTimeout(1000);

    console.log('✍️ Preenchendo CPF/CNPJ...');
    await page.fill('#identificacao', cnpj);

    console.log('🚀 Emitindo certidão...');
    await page.click('button:has-text("Emitir Certidão")');

    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch {
      console.warn(
        '⚠️ Timeout ao aguardar a navegação. Prosseguindo para download...',
      );
    }

    console.log('✅ Formulário enviado! Aguardando botão de download...');
    await page.waitForSelector('a[href*="certidao"]', {
      state: 'visible',
      timeout: 5000,
    });

    console.log('📥 Botão de download encontrado!');
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.click('a[href*="certidao"]'),
    ]);

    const downloadPath = path.resolve(
      downloadDir,
      `${cnpj}_${Date.now()}_${certificate.replace(/\s+/g, '_')}.pdf`,
    );
    await download.saveAs(downloadPath);

    console.log(
      `✅ Certidão "${certificate}" baixada com sucesso: ${downloadPath}`,
    );
    return downloadPath;
  }
}
