import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SecretariaFazendaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Secretaria da fazenda: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    let retries = 3;
    while (retries > 0) {
      try {
        await page.goto(this.config.url, {
          waitUntil: 'domcontentloaded',
          timeout: 60000,
        });
        break;
      } catch (error) {
        console.warn(
          `⚠️ Erro ao carregar a página. Tentativas restantes: ${retries - 1}`,
        );
        retries--;
        if (retries === 0)
          throw new Error(
            '❌ Erro ao carregar a página da Secretaria da Fazenda - PR',
          );
      }
    }

    console.log('✅ Página carregada! Preenchendo CNPJ...');
    await page.waitForSelector('#EmissaoCnpj', {
      state: 'visible',
      timeout: 20000,
    });
    await page.fill('#EmissaoCnpj', cnpj);

    console.log('🚀 Submetendo formulário...');
    await page.click('#submitBtn');

    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch (error) {
      console.warn(
        '⚠️ Timeout ao aguardar nova página. Prosseguindo para capturar resultado...',
      );
    }

    console.log(
      '✅ Formulário enviado! Aguardando botão de impressão da certidão...',
    );
    const downloadButtonSelector = 'a[onclick*="pdfCertidaoNegativa"]';
    await page.waitForSelector(downloadButtonSelector, {
      state: 'visible',
      timeout: 20000,
    });
    console.log('✅ Botão de impressão encontrado! Simulando clique...');

    // Usa o download event do Playwright para capturar o PDF
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.click(downloadButtonSelector),
    ]);

    console.log('📥 Download iniciado, aguardando o PDF...');
    const pdfPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_certidao.pdf`,
    );
    await download.saveAs(pdfPath);
    console.log('✅ Certidão baixada com sucesso:', pdfPath);
    return pdfPath;
  }
}
