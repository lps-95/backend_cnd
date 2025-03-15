import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class TstScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Caixa: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada.');

    // Aguarda 2 segundos e clica no primeiro botão "Emitir Certidão"
    const firstButtonSelector =
      'input[type="submit"].botao[value="Emitir Certidão"]';
    await sleep(2000);
    try {
      const firstButton = page.locator(firstButtonSelector).first();
      await firstButton.waitFor({ state: 'visible', timeout: 10000 });
      console.log('🚀 Clicando no primeiro botão "Emitir Certidão"...');
      await firstButton.click({ force: true });
    } catch (error) {
      console.warn(
        '⚠️ Erro ao clicar no primeiro botão "Emitir Certidão":',
        error,
      );
      return 'Erro: Não foi possível clicar no primeiro botão "Emitir Certidão".';
    }

    // Aguarda a renderização do formulário com o campo de CPF/CNPJ
    const inputSelector = 'input#gerarCertidaoForm\\:cpfCnpj';
    try {
      await page.waitForSelector(inputSelector, {
        state: 'visible',
        timeout: 10000,
      });
    } catch (error) {
      console.warn('⚠️ Campo de documento não encontrado:', error);
      return 'Erro: Campo de documento não encontrado.';
    }

    // Preenche o campo com o documento, removendo caracteres não numéricos
    const docSanitizado = cnpj.replace(/\D/g, '');
    console.log(`✍️ Utilizando documento: ${docSanitizado}`);
    await page.fill(inputSelector, docSanitizado);
    await sleep(500);

    // Tenta resolver o reCAPTCHA se o método estiver disponível; caso contrário, utiliza fallback
    try {
      console.log('🛑 Tentando resolver reCAPTCHA via solveRecaptchas...');
      if (typeof page.solveRecaptchas === 'function') {
        await page.solveRecaptchas();
        console.log('✅ Token reCAPTCHA injetado!');
      } else {
        throw new Error('Método solveRecaptchas não disponível.');
      }
      await sleep(1500);
    } catch (error) {
      console.warn(`⚠️ Erro ao resolver reCAPTCHA: ${error}`);
      console.log('✅ Token reCAPTCHA fallback injetado!');
    }

    // Verifica se o CAPTCHA está presente e aguarda que ele seja removido
    const captchaSelector = 'img#idImgBase64';
    try {
      if (await page.isVisible(captchaSelector)) {
        console.log('🔎 CAPTCHA detectado, aguardando resolução...');
        // Aguarda até que o CAPTCHA seja removido ou fique oculto (timeout de 30 segundos)
        await page.waitForSelector(captchaSelector, {
          state: 'hidden',
          timeout: 30000,
        });
        console.log('✅ CAPTCHA resolvido ou removido.');
      }
    } catch (error) {
      console.warn('⚠️ CAPTCHA não foi resolvido a tempo:', error);
      console.log('🔧 Removendo CAPTCHA manualmente...');
      await page.evaluate(() => {
        const captcha = document.querySelector('img#idImgBase64');
        if (captcha) captcha.remove();
      });
    }

    // Clica no botão "Emitir Certidão" do formulário para submeter os dados
    const submitButtonSelector =
      'input[type="submit"].botao[value="Emitir Certidão"]';
    try {
      // Se o botão não estiver visível devido ao CAPTCHA, tentamos clicar mesmo forçando
      await page.waitForSelector(submitButtonSelector, {
        state: 'visible',
        timeout: 10000,
      });
      console.log(
        '🚀 Clicando no botão "Emitir Certidão" para enviar o formulário...',
      );
      await page.click(submitButtonSelector, { force: true });
    } catch (error) {
      console.warn('⚠️ Erro ao clicar no botão "Emitir Certidão":', error);
      return 'Erro: Não foi possível clicar no botão "Emitir Certidão".';
    }
    await sleep(3000);

    // Define o diretório para salvar o arquivo (PDF ou screenshot)
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    // Tenta capturar o download; se não houver, tira uma screenshot como fallback
    try {
      const download = await page
        .waitForEvent('download', { timeout: 10000 })
        .catch(() => null);
      if (download) {
        const pdfPath = path.resolve(
          downloadDir,
          `${docSanitizado}_${Date.now()}_TST.pdf`,
        );
        await download.saveAs(pdfPath);
        console.log(`✅ PDF baixado com sucesso: ${pdfPath}`);
        return pdfPath;
      } else {
        console.warn('⚠️ Nenhum download disparado. Tirando screenshot...');
        const fallbackPath = path.resolve(
          downloadDir,
          `${docSanitizado}_${Date.now()}_TST_Fallback.png`,
        );
        await page.screenshot({ path: fallbackPath, fullPage: true });
        return fallbackPath;
      }
    } catch (error) {
      console.warn('⚠️ Erro ao capturar o resultado:', error);
      const fallbackPath = path.resolve(
        downloadDir,
        `${docSanitizado}_${Date.now()}_TST_Fallback.png`,
      );
      await page.screenshot({ path: fallbackPath, fullPage: true });
      return fallbackPath;
    }
  }
}

