import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveCaptcha } from '../solvers/captcha-2captcha-solver';

export class IbamaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site do IBAMA em: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('✅ Página carregada! Tentando abrir o formulário...');
    try {
      await page.waitForSelector('#lnk1', { state: 'visible', timeout: 20000 });
      console.log('✅ Botão encontrado! Clicando para abrir o formulário...');
      await page.click('#lnk1');
    } catch (error) {
      console.error('❌ Erro ao tentar abrir o formulário.', error);
      throw new Error('Erro ao tentar abrir o formulário.');
    }

    await page.waitForSelector('input#p_num_cpf_cnpj', {
      state: 'visible',
      timeout: 20000,
    });
    console.log('✅ Formulário aberto! Preenchendo CNPJ...');
    await page.fill('input#p_num_cpf_cnpj', cnpj);

    console.log('🔘 Localizando iframe do hCaptcha...');
    const iframeLocator = page.frameLocator('iframe[src*="hcaptcha"]');

    console.log('🔘 Selecionando checkbox do hCaptcha...');
    try {
      await iframeLocator
        .locator('div[role="checkbox"]')
        .waitFor({ state: 'visible', timeout: 10000 });
      await iframeLocator.locator('div[role="checkbox"]').click();
      console.log('✅ Checkbox marcado!');
    } catch (error) {
      console.error('❌ Erro ao marcar checkbox do hCaptcha:', error);
      throw new Error('Erro ao selecionar checkbox do hCaptcha.');
    }

    console.log('🛑 Captcha encontrado! Tentando resolver...');
    const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');
    await iframeLocator.locator('img').screenshot({ path: captchaPath });
    const captchaText = await solveCaptcha(captchaPath);
    console.log(`✅ Captcha resolvido: "${captchaText}"`);
    if (!captchaText) throw new Error('❌ Captcha inválido.');

    await iframeLocator
      .locator('[name="h-captcha-response"]')
      .fill(captchaText);

    console.log('🚀 Submetendo formulário...');
    await page.click('button:has-text("Pesquisar")');

    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch {
      console.warn('⚠️ Timeout ao aguardar a nova página. Prosseguindo...');
    }

    console.log('✅ Formulário enviado!');
    await page.waitForSelector('a[href*="certidao"]', {
      state: 'visible',
      timeout: 20000,
    });

    console.log('📥 Botão de download encontrado! Baixando a certidão...');
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.click('a[href*="certidao"]'),
    ]);

    const downloadPath = path.resolve(
      downloadDir,
      `${cnpj}_${Date.now()}_certidao.pdf`,
    );
    await download.saveAs(downloadPath);
    console.log('✅ Certidão baixada com sucesso:', downloadPath);
    return downloadPath;
  }
}
