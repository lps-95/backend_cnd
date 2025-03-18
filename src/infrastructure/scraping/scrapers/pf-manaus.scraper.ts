import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveCaptchaImageWith2Captcha } from '../solvers/solveWithImage';

export class PrefeituraManausScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(
      `🌎 Acessando o site da Prefeitura de Manaus: ${this.config.url}`,
    );
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('[Prefeitura Manaus] Página carregada.');

    // Obtém o iframe que contém os elementos de consulta
    const iframeElement = await page.$('iframe.servico-iframe');
    if (!iframeElement) {
      throw new Error(
        '❌ Não foi possível encontrar o iframe da Prefeitura de Manaus.',
      );
    }
    const frame = await iframeElement.contentFrame();
    if (!frame) {
      throw new Error('❌ Não foi possível acessar o conteúdo do iframe.');
    }

    // Determina o tipo de contribuinte (CPF ou CNPJ)
    const tipoContribuinte = cnpj.length <= 11 ? 'CPF' : 'CNPJ';
    if (tipoContribuinte === 'CPF') {
      await frame.check('#vTIPOFILTRO4');
      console.log('[Prefeitura Manaus] Radio CPF selecionado.');
    } else {
      await frame.check('#vTIPOFILTRO3');
      console.log('[Prefeitura Manaus] Radio CNPJ selecionado.');
    }

    // Preenche o campo do filtro com o CNPJ
    await frame.fill('#vNRFILTRO', cnpj);
    console.log(`[Prefeitura Manaus] Campo de documento preenchido: ${cnpj}`);

    // Aguarda o captcha e captura a URL da imagem
    await frame.waitForSelector('#captchaImage img', { timeout: 30000 });
    const captchaImageEl = await frame.$('#captchaImage img');
    if (!captchaImageEl) {
      throw new Error('❌ Não foi possível localizar a imagem do captcha.');
    }
    const captchaSrc = await captchaImageEl.getAttribute('src');
    if (!captchaSrc) {
      throw new Error('❌ A imagem de captcha não possui atributo src.');
    }
    console.log('[Prefeitura Manaus] URL do Captcha:', captchaSrc);

    // Baixa a imagem do captcha e resolve via 2Captcha
    const captchaBuffer = await this.downloadCaptchaImage(captchaSrc, page);
    const captchaSolution = await solveCaptchaImageWith2Captcha(captchaBuffer);
    console.log('[Prefeitura Manaus] Captcha resolvido:', captchaSolution);

    // Preenche o campo do captcha com a solução
    await frame.fill('#_cfield', captchaSolution);
    console.log('[Prefeitura Manaus] Campo do captcha preenchido.');

    // Clica no botão de consulta e aguarda popup
    const popupPromise = page
      .waitForEvent('popup', { timeout: 5000 })
      .catch(() => null);
    await frame.click('input[name="BTNCONSULTAR"]');
    console.log('[Prefeitura Manaus] Botão de consulta clicado.');

    const resultPage = await popupPromise;
    let screenshotPath: string;
    if (resultPage) {
      console.log('[Prefeitura Manaus] Popup de resultado detectado.');
      await resultPage.waitForLoadState('networkidle', { timeout: 60000 });
      await resultPage.waitForSelector('.ResultadoCertidao', {
        timeout: 60000,
      });
      console.log('[Prefeitura Manaus] Resultados encontrados na popup.');
      screenshotPath = `screenshots/prefeitura-manaus-${Date.now()}.png`;
      await resultPage.screenshot({ path: screenshotPath, fullPage: true });
    } else {
      console.log(
        '[Prefeitura Manaus] Nenhum popup detectado. Tirando screenshot da página atual.',
      );
      screenshotPath = `screenshots/prefeitura-manaus-${Date.now()}.png`;
      await page.screenshot({ path: screenshotPath, fullPage: true });
    }

    console.log(`[Prefeitura Manaus] Screenshot tirado: ${screenshotPath}`);
    return screenshotPath;
  }

  /**
   * Baixa a imagem do captcha utilizando o objeto Request do page.
   */
  private async downloadCaptchaImage(
    captchaSrc: string,
    page: Page,
  ): Promise<Buffer> {
    const absoluteUrl = captchaSrc.startsWith('http')
      ? captchaSrc
      : new URL(captchaSrc, this.config.url).toString();

    const response = await page.request.get(absoluteUrl);
    if (!response.ok()) {
      throw new Error(`❌ Falha ao baixar captcha: HTTP ${response.status()}`);
    }
    return response.body();
  }
}

