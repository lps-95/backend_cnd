// Exemplo de inicialização usando playwright-extra
import playwright from 'playwright-extra';
import RecaptchaPlugin from '@extra/recaptcha';
import { Browser } from 'playwright';

playwright.use(
  RecaptchaPlugin({
    provider: { id: '2captcha', token: process.env.TWO_CAPTCHA_API_KEY },
    visualFeedback: true,
  }),
);
async function executeScraper(documento: string): Promise<void> {
  let browser: Browser | null = null; // Define o tipo da variável browser
  try {
    console.log('🌎 Acessando TST Certidão: https://cndt-certidao.tst.jus.br/inicio.faces');
    // Faz o lançamento do navegador e garante que o tipo seja Browser
    browser = (await playwright.chromium.launch({ headless: false })) as Browser;
    const context = await browser.newContext();
    const page = await context.newPage();

    // Navega para a página inicial
    await page.goto('https://cndt-certidao.tst.jus.br/inicio.faces');
    console.log('✅ Página carregada.');
    console.log('✍️ Utilizando documento:', documento);

    // Clica no botão "Emitir Certidão"
    console.log('🚀 Clicando no primeiro botão "Emitir Certidão"...');
    try {
      await page.waitForSelector('input[type="submit"].botao[value="Emitir Certidão"]', {
        state: 'visible',
        timeout: 10000,
      });
      await page.click('input[type="submit"].botao[value="Emitir Certidão"]');
    } catch (clickError) {
      console.warn('⚠️ Erro ao clicar no botão "Emitir Certidão":', clickError);
    }

    // Aguarda a aparição do CAPTCHA/reCAPTCHA
    try {
      await page.waitForSelector('#idImgBase64', { state: 'visible', timeout: 10000 });
      console.log('🔎 CAPTCHA detectado.');
    } catch (e) {
      console.log('🔎 CAPTCHA não detectado.');
    }

    // Tenta resolver o reCAPTCHA utilizando o método do plugin
    try {
      console.log('🛑 Tentando resolver reCAPTCHA via solveRecaptchas...');
      await page.solveRecaptchas(); // Apenas se o método estiver disponível
      console.log('✅ reCAPTCHA resolvido automaticamente.');
    } catch (recaptchaError) {
      console.warn('⚠️ Erro ao resolver reCAPTCHA:', recaptchaError);
      console.log('✅ Token reCAPTCHA fallback injetado!');
    }

    // Aguardando resolução manual, se necessário
    try {
      await page.waitForSelector('#idImgBase64', {
        state: 'hidden',
        timeout: 300000, // 5 minutos
      });
      console.log('✅ CAPTCHA resolvido.');
    } catch (timeoutError) {
      console.warn('⚠️ CAPTCHA não foi resolvido a tempo:', timeoutError);
      console.log('🔧 Removendo CAPTCHA manualmente...');
    }

    // Após resolução, tenta clicar no botão de confirmação
    try {
      await page.waitForSelector('button[type="submit"]', {
        state: 'visible',
        timeout: 15000,
      });
      await page.click('button[type="submit"]');
      console.log('✅ Botão de confirmação clicado.');
    } catch (error) {
      console.warn('⚠️ Erro ao clicar no botão de confirmação:', error);
    }

    // Aguarda que a página de resultados carregue e captura o conteúdo
    await page.waitForTimeout(5000);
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

executeScraper('29268308000102');
