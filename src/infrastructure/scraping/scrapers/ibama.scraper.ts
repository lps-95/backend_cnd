import { solveCaptcha } from '@/infrastructure/scraping/captcha-2captcha-solver';
import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

export class IbamaScraper implements IScraper {
  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site do IBAMA...`);

    // 🔹 Acessa a página principal
    await page.goto('https://servicos.ibama.gov.br/sicafiext/sistema.php', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log(`✅ Página carregada! Tentando abrir o formulário...`);

    try {
      // 🔹 Clicar no botão "Certidão Negativa de Débito" pelo ID
      const openFormButtonSelector = '#lnk1';

      await page.waitForSelector(openFormButtonSelector, { timeout: 20000 });
      console.log('✅ Botão encontrado! Clicando para abrir o formulário...');
      await page.click(openFormButtonSelector);
    } catch (error) {
      console.error('❌ Erro ao tentar abrir o formulário.', error);
      throw new Error('Erro ao tentar abrir o formulário.');
    }

    // 🔹 Aguarda o modal/form abrir
    await page.waitForSelector('input#p_num_cpf_cnpj', { timeout: 20000 });

    console.log(`✅ Formulário aberto! Preenchendo CNPJ...`);
    await page.type('input#p_num_cpf_cnpj', cnpj);

    // ✅ **Entrando no iframe do hCaptcha**
    console.log('🔘 Localizando iframe do hCaptcha...');
    await page.waitForSelector('iframe[src*="hcaptcha"]', { timeout: 10000 });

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

    // ✅ **Selecionar checkbox dentro do iframe**
    console.log('🔘 Selecionando checkbox do hCaptcha...');
    const captchaCheckboxSelector = 'div[role="checkbox"]';

    try {
      await iframe.waitForSelector(captchaCheckboxSelector, { timeout: 10000 });
      await iframe.click(captchaCheckboxSelector);
      console.log('✅ Checkbox marcado!');
    } catch (error) {
      console.error('❌ Erro ao marcar checkbox do hCaptcha:', error);
      throw new Error('Erro ao selecionar checkbox do hCaptcha.');
    }

    // ✅ **Resolver CAPTCHA com 2Captcha**
    console.log('🛑 Captcha encontrado! Tentando resolver...');
    const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');

    // Captura a imagem do Captcha dentro do iframe
    const captchaElement = await iframe.$('img');
    if (!captchaElement) throw new Error('❌ Captcha não encontrado.');

    await captchaElement.screenshot({ path: captchaPath });

    // Envia para o 2Captcha
    const captchaText = await solveCaptcha(captchaPath);
    console.log(`✅ Captcha resolvido: "${captchaText}"`);

    if (!captchaText || captchaText.length < 4) {
      throw new Error('❌ Captcha inválido.');
    }

    // 🔹 Preencher Captcha dentro do iframe
    await iframe.evaluate((captcha) => {
      (
        document.querySelector(
          '[name="h-captcha-response"]',
        ) as HTMLInputElement
      ).value = captcha;
    }, captchaText);

    console.log('🚀 Submetendo formulário...');
    await page.click('button:has-text("Pesquisar")');

    // 🔹 Aguarda a nova página carregar
    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch (error) {
      console.warn(
        '⚠️ Timeout ao aguardar a nova página. Tentando capturar a certidão mesmo assim...',
      );
    }

    console.log('✅ Formulário enviado!');

    // 🔹 Clicar no botão "Certidão Negativa de Débito"
    const certidaoDownloadSelector = 'a[href*="certidao"]';
    await page.waitForSelector(certidaoDownloadSelector, { timeout: 20000 });
    console.log('📥 Baixando a certidão...');

    const downloadPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_certidao.pdf`,
    );

    // Configura o Puppeteer para baixar arquivos
    const client = await page.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: path.dirname(downloadPath),
    });

    // 🔹 Clica no botão de download
    await page.click(certidaoDownloadSelector);

    // 🔄 Aguarda o arquivo ser baixado
    let downloadSuccess = false;
    for (let i = 0; i < 10; i++) {
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Espera 3s

      if (fs.existsSync(downloadPath)) {
        downloadSuccess = true;
        break;
      }
    }

    if (!downloadSuccess) {
      throw new Error('❌ O arquivo PDF não foi baixado a tempo.');
    }

    console.log('✅ Certidão baixada com sucesso:', downloadPath);
    return downloadPath;
  }
}

