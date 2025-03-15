// src/infrastructure/scraping/configs/scraper.ts
import { Browser, chromium, Page as PWPage } from 'playwright';
import { solveCaptcha } from '../solvers/captchaSolver';

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function executeScraper(documento: string): Promise<void> {
  let browser: Browser | null = null;
  try {
    console.log(
      '🌎 Acessando TST Certidão: https://cndt-certidao.tst.jus.br/inicio.faces',
    );
    browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();

    // Fazendo cast para PWPage para unificar os tipos
    const page = (await context.newPage()) as unknown as PWPage;

    await page.goto('https://cndt-certidao.tst.jus.br/inicio.faces');
    console.log('✅ Página carregada.');

    // Clicar no primeiro botão "Emitir Certidão"
    console.log('🚀 Clicando no primeiro botão "Emitir Certidão"...');
    try {
      await page.waitForSelector(
        'input[type="submit"].botao[value="Emitir Certidão"]',
        { state: 'visible', timeout: 10000 },
      );
      await page.click('input[type="submit"].botao[value="Emitir Certidão"]');
    } catch (clickError) {
      console.warn('⚠️ Erro ao clicar no botão "Emitir Certidão":', clickError);
    }

    // Aguarda que o CAPTCHA apareça
    try {
      await page.waitForSelector('#idImgBase64', {
        state: 'visible',
        timeout: 10000,
      });
      console.log('🔎 CAPTCHA detectado.');
    } catch (e) {
      console.log('🔎 CAPTCHA não detectado.');
    }

    // Tenta resolver o CAPTCHA via 2Captcha
    let captchaResposta = '';
    try {
      captchaResposta = await solveCaptcha(page);
    } catch (captchaError) {
      console.warn(
        '⚠️ Erro ao resolver CAPTCHA automaticamente:',
        captchaError,
      );
      console.log(
        '🔧 Por favor, resolva o CAPTCHA manualmente e pressione ENTER para continuar...',
      );
      await new Promise((resolve) => process.stdin.once('data', resolve));
    }

    // Se houver resposta do CAPTCHA, insere no campo
    if (captchaResposta) {
      await page.fill('#idCampoResposta', captchaResposta);
      console.log('✅ Campo CAPTCHA preenchido.');
    } else {
      console.log(
        '⚠️ Nenhuma resposta automática. Intervenção manual pode ser necessária.',
      );
    }

    // Clique no botão para confirmar (exemplo)
    try {
      await page.waitForSelector('button[type="submit"]', {
        state: 'visible',
        timeout: 10000,
      });
      await page.click('button[type="submit"]');
      console.log('✅ Botão de confirmação clicado.');
    } catch (error) {
      console.warn('⚠️ Erro ao clicar no botão de confirmação:', error);
    }

    // Aguarda a geração dos dados ou a página de resultados
    await page.waitForTimeout(5000); // ajuste conforme necessário
    const conteudo = await page.content();
    console.log('📄 Conteúdo da página:', conteudo);

    console.log('✅ Scraping finalizado com sucesso.');
  } catch (error) {
    console.error('Erro no scraper:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Inicia o scraper com o documento desejado
executeScraper('29268308000102');

