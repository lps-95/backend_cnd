import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

export class SecretariaFazendaScraper implements IScraper {
  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site da Secretaria da Fazenda - PR...`);

    // 🔄 Tentativa de acesso ao site com retries
    let retries = 3;
    while (retries > 0) {
      try {
        await page.goto(
          'http://www.cdw.fazenda.pr.gov.br/cdw/emissao/certidaoAutomatica',
          { waitUntil: 'domcontentloaded', timeout: 60000 },
        );
        break; // Sai do loop se a página carregar corretamente
      } catch (error) {
        console.warn(
          `⚠️ Erro ao carregar a página. Tentativa restante: ${retries - 1}`,
        );
        retries--;
        if (retries === 0)
          throw new Error(
            '❌ Erro ao carregar a página da Secretaria da Fazenda - PR',
          );
      }
    }

    console.log(`✅ Página carregada! Preenchendo CNPJ...`);
    await page.waitForSelector('#EmissaoCnpj', { timeout: 20000 });
    await page.type('#EmissaoCnpj', cnpj);

    console.log('🚀 Submetendo formulário...');
    await page.click('#submitBtn');

    // 🔄 Aguarda carregamento da página
    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch (error) {
      console.warn(
        '⚠️ Timeout ao aguardar nova página. Tentando capturar resultado mesmo assim...',
      );
    }

    console.log(
      '✅ Formulário enviado! Aguardando botão de impressão da certidão...',
    );

    // ✅ Aguardar o botão "CLIQUE AQUI"
    const downloadButtonSelector = 'a[onclick*="pdfCertidaoNegativa"]';
    await page.waitForSelector(downloadButtonSelector, { timeout: 20000 });

    console.log('✅ Botão de impressão encontrado! Simulando clique...');

    // **Acionando o clique no botão de download**
    const downloadButton = await page.$(downloadButtonSelector);
    if (!downloadButton)
      throw new Error('❌ Botão de download não encontrado.');

    await page.evaluate((el) => (el as HTMLElement).click(), downloadButton);

    console.log('📥 Aguardando download do PDF...');

    // **Aguarda o arquivo ser baixado**
    const pdfPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_certidao.pdf`,
    );

    let downloadSuccess = false;
    for (let i = 0; i < 10; i++) {
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Espera 3s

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

