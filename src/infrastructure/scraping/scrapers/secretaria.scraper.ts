// src/infrastructure/scraping/scrapers/secretaria.scraper.ts
import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

export class SecretariaFazendaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site da Secretaria da Fazenda - PR em: ${this.url}`);

    let retries = 3;
    while (retries > 0) {
      try {
        await page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        break;
      } catch (error) {
        console.warn(`⚠️ Erro ao carregar a página. Tentativas restantes: ${retries - 1}`);
        retries--;
        if (retries === 0)
          throw new Error('❌ Erro ao carregar a página da Secretaria da Fazenda - PR');
      }
    }

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await page.waitForSelector('#EmissaoCnpj', { timeout: 20000 });
    await page.type('#EmissaoCnpj', cnpj);

    console.log('🚀 Submetendo formulário...');
    await page.click('#submitBtn');

    try {
      await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 });
    } catch (error) {
      console.warn('⚠️ Timeout ao aguardar nova página. Prosseguindo para capturar resultado...');
    }

    console.log('✅ Formulário enviado! Aguardando botão de impressão da certidão...');
    const downloadButtonSelector = 'a[onclick*="pdfCertidaoNegativa"]';
    await page.waitForSelector(downloadButtonSelector, { timeout: 20000 });
    console.log('✅ Botão de impressão encontrado! Simulando clique...');

    const downloadButton = await page.$(downloadButtonSelector);
    if (!downloadButton)
      throw new Error('❌ Botão de download não encontrado.');
    await page.evaluate((el) => (el as HTMLElement).click(), downloadButton);

    console.log('📥 Aguardando download do PDF...');
    const pdfPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_certidao.pdf`
    );

    let downloadSuccess = false;
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      if (fs.existsSync(pdfPath)) {
        downloadSuccess = true;
        break;
      }
    }
    if (!downloadSuccess) {
      throw new Error('❌ O arquivo PDF não foi baixado a tempo.');
    }
    console.log('✅ Certidão baixada com sucesso:', pdfPath);
    return pdfPath;
  }
}
