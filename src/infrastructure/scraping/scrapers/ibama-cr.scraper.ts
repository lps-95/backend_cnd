import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
import { solveHCaptchaWith2Captcha } from '../solvers/captchaWith2.solve';

export class IbamaCRScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(
    page: Page,
    document: string,
    certificate: string,
  ): Promise<string> {
    console.log('[IBAMA - CR] Iniciando scraper. Documento:', document);

    // 1. Aumenta o timeout de navegação para evitar erros de Timeout
    page.setDefaultNavigationTimeout(120000);

    // 2. Acessa a página inicial
    await page.goto(this.url, { waitUntil: 'domcontentloaded' });
    console.log('[IBAMA - CR] Página carregada.');

    // 3. Preenche o CPF/CNPJ
    await page.fill('#num_cpf_cnpj', document);

    // 4. Clica no botão “Consultar”
    await page.click('#btnPesquisa');
    console.log('[IBAMA - CR] Botão “Consultar” clicado.');

    // 5. Espera que o hCaptcha apareça usando um seletor baseado no atributo data-sitekey
    try {
      await page.waitForSelector('div[data-sitekey]', { timeout: 60000 });
      console.log('[IBAMA - CR] hCaptcha detectado na tela.');
    } catch (err) {
      throw new Error(
        'hCaptcha não apareceu a tempo ou seletor não encontrado.',
      );
    }

    // 6. Captura o sitekey a partir do elemento que possui o atributo data-sitekey
    const sitekey = await page.getAttribute(
      'div[data-sitekey]',
      'data-sitekey',
    );
    if (!sitekey) {
      throw new Error('hCaptcha sitekey não encontrado na página.');
    }
    console.log(`[IBAMA - CR] sitekey encontrado: ${sitekey}`);

    // 7. Resolve o hCaptcha via 2Captcha
    const token = await solveHCaptchaWith2Captcha(this.url, sitekey);
    console.log('[IBAMA - CR] Token hCaptcha obtido:', token);

    // 8. Injeta o token no campo hidden do hCaptcha (e também em g-recaptcha-response, se existir)
    await page.evaluate((captchaToken: string) => {
      const captchaField = window.document.querySelector<HTMLTextAreaElement>(
        '[name="h-captcha-response"]',
      );
      if (!captchaField) {
        throw new Error('Campo h-captcha-response não encontrado.');
      }
      captchaField.value = captchaToken;

      // Se houver também o campo para reCAPTCHA, preenche-o
      const recaptchaField = window.document.querySelector<HTMLTextAreaElement>(
        '[name="g-recaptcha-response"]',
      );
      if (recaptchaField) {
        recaptchaField.value = captchaToken;
      }
    }, token);

    console.log('[IBAMA - CR] Token hCaptcha injetado com sucesso.');

    // 9. Aguarda a resposta do servidor após a resolução do captcha
    try {
      await page.waitForNavigation({
        waitUntil: 'networkidle',
        timeout: 120000,
      });
      console.log('[IBAMA - CR] Navegação pós-captcha concluída.');
    } catch (err) {
      console.warn(
        '[IBAMA - CR] Timeout esperando resposta após o captcha.',
        err,
      );
      throw err;
    }

    // 10. Tira um screenshot do resultado final
    const screenshotPath = `screenshots/ibama-cr-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[IBAMA - CR] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}

