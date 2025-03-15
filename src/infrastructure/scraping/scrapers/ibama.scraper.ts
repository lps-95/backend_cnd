import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
import { solveCaptcha } from '../solvers/captcha-2captcha-solver';

export class IbamaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site do IBAMA em: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    console.log('✅ Página carregada! Tentando abrir o formulário...');
    try {
      const openFormButtonSelector = '#lnk1';
      await page.waitForSelector(openFormButtonSelector, {
        state: 'visible',
        timeout: 20000,
      });
      console.log('✅ Botão encontrado! Clicando para abrir o formulário...');
      await page.click(openFormButtonSelector);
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
    await page.waitForSelector('iframe[src*="hcaptcha"]', {
      state: 'visible',
      timeout: 10000,
    });
    const iframeElement = await page.$('iframe[src*="hcaptcha"]');
    if (!iframeElement) {
      throw new Error('❌ Erro: iframe do hCaptcha não encontrado.');
    }
    const iframe = await iframeElement.contentFrame();
    if (!iframe) {
      throw new Error(
        '❌ Erro: Não foi possível acessar o iframe do hCaptcha.',
      );
    }

    console.log('🔘 Selecionando checkbox do hCaptcha...');
    const captchaCheckboxSelector = 'div[role="checkbox"]';
    try {
      await iframe.waitForSelector(captchaCheckboxSelector, {
        state: 'visible',
        timeout: 10000,
      });
      await iframe.click(captchaCheckboxSelector);
      console.log('✅ Checkbox marcado!');
    } catch (error) {
      console.error('❌ Erro ao marcar checkbox do hCaptcha:', error);
      throw new Error('Erro ao selecionar checkbox do hCaptcha.');
    }

    console.log('🛑 Captcha encontrado! Tentando resolver...');
    const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');
    const captchaElement = await iframe.$('img');
    if (!captchaElement) throw new Error('❌ Captcha não encontrado.');
    await captchaElement.screenshot({ path: captchaPath });
    const captchaText = await solveCaptcha(captchaPath);
    console.log(`✅ Captcha resolvido: "${captchaText}"`);
    if (!captchaText || captchaText.length < 4) {
      throw new Error('❌ Captcha inválido.');
    }
    await iframe.evaluate((captcha) => {
      const captchaInput = document.querySelector(
        '[name="h-captcha-response"]',
      ) as HTMLInputElement;
      if (captchaInput) {
        captchaInput.value = captcha;
      }
    }, captchaText);

    console.log('🚀 Submetendo formulário...');
    await page.click('button:has-text("Pesquisar")');

    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch (error) {
      console.warn('⚠️ Timeout ao aguardar a nova página. Prosseguindo...');
    }
    console.log('✅ Formulário enviado!');

    const certidaoDownloadSelector = 'a[href*="certidao"]';
    await page.waitForSelector(certidaoDownloadSelector, {
      state: 'visible',
      timeout: 20000,
    });
    console.log('📥 Botão de download encontrado! Baixando a certidão...');

    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      page.click(certidaoDownloadSelector),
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
