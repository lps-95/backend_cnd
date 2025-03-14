import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

const CERTIFICATE_MAP: Record<string, string> = {
  'Certidão Nada Consta - Criminal': 'Certidão Judicial Criminal',
  'Certidão Nada Consta - Cível': 'Certidão Judicial Cível',
};

export class JusticaFederalRJScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string, certificate: string): Promise<string> {
    if (!certificate) {
      throw new Error('Tipo de certidão não informado.');
    }
    const mappedCertificate = CERTIFICATE_MAP[certificate] || certificate;

    console.log(`🌎 Acessando site da Justiça Federal do RJ em: ${this.url}`);
    await page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    console.log('✅ Página carregada! Selecionando o tipo de certidão...');

    // 1️⃣ Abrir o dropdown de seleção (clicando no input readonly)
    const tipoCertidaoInputSelector = 'input[name="tipoCertidao"]';
    await page.waitForSelector(tipoCertidaoInputSelector, { state: 'visible', timeout: 20000 });
    await page.click(tipoCertidaoInputSelector);
    await page.waitForTimeout(1000);

    // 2️⃣ Selecionar a opção correta usando o valor real do dropdown (em minúsculas)
    const certificateNormalized = mappedCertificate.toLowerCase();
    const optionXPath = `//button[contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), "${certificateNormalized}")]`;
    const optionLocator = page.locator(`xpath=${optionXPath}`);
    if (await optionLocator.count() === 0) {
      throw new Error(`❌ Opção "${mappedCertificate}" não encontrada no dropdown.`);
    }
    console.log(`✅ Opção "${mappedCertificate}" encontrada! Clicando...`);
    await optionLocator.first().click();
    await page.waitForTimeout(1000);
    console.log(`✅ Certidão "${mappedCertificate}" selecionada!`);

    // 3️⃣ Preencher o campo de CPF/CNPJ
    const identificacaoSelector = '#identificacao';
    await page.waitForSelector(identificacaoSelector, { state: 'visible', timeout: 20000 });
    console.log('✍️ Preenchendo CPF/CNPJ...');
    await page.fill(identificacaoSelector, cnpj);

    // 4️⃣ Submeter o formulário: procurar o botão "EMITIR CERTIDÃO"
    const emitirButtonXPath = `//button[.//div[contains(@class, 'md-button-content') and contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'emitir certidão')]]`;
    const emitirLocator = page.locator(`xpath=${emitirButtonXPath}`);
    if (await emitirLocator.count() === 0) {
      throw new Error('❌ Botão "EMITIR CERTIDÃO" não encontrado.');
    }
    console.log('🚀 Emitindo certidão...');
    await emitirLocator.first().click();

    // 5️⃣ Aguardar a navegação ou timeout
    try {
      await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 });
    } catch (error) {
      console.warn('⚠️ Timeout ao aguardar a navegação. Prosseguindo para download...');
    }
    console.log('✅ Formulário enviado! Aguardando botão de download da certidão...');

    // 6️⃣ Aguardar o botão de download por 5s.
    const downloadButtonSelector = 'a[href*="certidao"]';
    try {
      await page.waitForSelector(downloadButtonSelector, { state: 'visible', timeout: 5000 });
      console.log('📥 Botão de download encontrado!');
    } catch (error) {
      console.log('❌ Botão de download não apareceu em 5s. Tirando screenshot...');
      const screenshotDir = path.resolve(__dirname, '../../../temp');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(screenshotDir, `download_unavailable_${Date.now()}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      throw new Error(`❌ O botão de download não apareceu no tempo previsto. Screenshot salvo em: ${screenshotPath}`);
    }

    // 7️⃣ Configurar o download e clicar para baixar
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.click(downloadButtonSelector)
    ]);
    const downloadPath = path.resolve(
      downloadDir,
      `${cnpj}_${Date.now()}_${mappedCertificate.replace(/\s+/g, '_')}.pdf`
    );
    await download.saveAs(downloadPath);
    console.log(`✅ Certidão "${mappedCertificate}" baixada com sucesso: ${downloadPath}`);
    return downloadPath;
  }
}
