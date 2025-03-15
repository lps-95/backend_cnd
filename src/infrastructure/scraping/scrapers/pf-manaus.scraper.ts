import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
import { solveCaptchaImageWith2Captcha } from '../solvers/solveWithImage';
// Certifique-se de que o caminho do solver está correto

export class PrefeituraManausScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(
    page: Page,
    document: string,
    certificate: string, // se necessário para outra lógica
  ): Promise<string> {
    console.log('[Prefeitura Manaus] Iniciando scraper.');

    // 1) Acessa a página principal
    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[Prefeitura Manaus] Página carregada.');

    // 2) Obtém o iframe que contém os elementos de consulta
    const iframeElement = await page.$('iframe.servico-iframe');
    if (!iframeElement) {
      throw new Error(
        'Não foi possível encontrar o iframe da Prefeitura de Manaus.',
      );
    }
    const frame = await iframeElement.contentFrame();
    if (!frame) {
      throw new Error('Não foi possível acessar o conteúdo do iframe.');
    }

    // 3) Determina o tipo de contribuinte com base no token ou heurística
    // Se o documento tiver 11 dígitos, assume CPF; caso contrário, CNPJ.
    const tipoContribuinte = document.length <= 11 ? 'CPF' : 'CNPJ';
    if (tipoContribuinte === 'CPF') {
      await frame.check('#vTIPOFILTRO4'); // seletor para CPF
      console.log('[Prefeitura Manaus] Radio CPF selecionado.');
    } else if (tipoContribuinte === 'CNPJ') {
      await frame.check('#vTIPOFILTRO3'); // seletor para CNPJ
      console.log('[Prefeitura Manaus] Radio CNPJ selecionado.');
    } else {
      throw new Error('Tipo de contribuinte não definido.');
    }

    // 4) Preenche o campo do filtro com o documento
    await frame.fill('#vNRFILTRO', document);
    console.log('[Prefeitura Manaus] Campo de documento preenchido:', document);

    // 5) Aguarda o captcha e captura a URL da imagem
    await frame.waitForSelector('#captchaImage img', { timeout: 30000 });
    const captchaImageEl = await frame.$('#captchaImage img');
    if (!captchaImageEl) {
      throw new Error('Não foi possível localizar a imagem do captcha.');
    }
    const captchaSrc = await captchaImageEl.getAttribute('src');
    if (!captchaSrc) {
      throw new Error('A imagem de captcha não possui atributo src.');
    }
    console.log('[Prefeitura Manaus] URL do Captcha:', captchaSrc);

    // 6) Baixa a imagem do captcha e resolve via 2Captcha
    const captchaBuffer = await this.downloadCaptchaImage(captchaSrc, page);
    const captchaSolution = await solveCaptchaImageWith2Captcha(captchaBuffer);
    console.log('[Prefeitura Manaus] Captcha resolvido:', captchaSolution);

    // 7) Preenche o campo do captcha com a solução
    await frame.fill('#_cfield', captchaSolution);
    console.log('[Prefeitura Manaus] Campo do captcha preenchido.');

    // 8) Clica no botão de consulta e aguarda se um popup for aberto em até 5 segundos
    const popupPromise = page
      .waitForEvent('popup', { timeout: 5000 })
      .catch(() => null);
    await frame.click('input[name="BTNCONSULTAR"]');
    console.log('[Prefeitura Manaus] Botão de consulta clicado.');

    const resultPage = await popupPromise;
    if (resultPage) {
      console.log('[Prefeitura Manaus] Popup de resultado detectado.');
      await resultPage.waitForLoadState('networkidle', { timeout: 60000 });
      console.log('[Prefeitura Manaus] Popup de resultado carregado.');
      // Aguarda os resultados na popup
      await resultPage.waitForSelector('.ResultadoCertidao', {
        timeout: 60000,
      });
      console.log('[Prefeitura Manaus] Resultados encontrados na popup.');
      const screenshotPath = `screenshots/prefeitura-manaus-${Date.now()}.png`;
      await resultPage.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`[Prefeitura Manaus] Screenshot tirado: ${screenshotPath}`);
      return screenshotPath;
    } else {
      console.log(
        '[Prefeitura Manaus] Nenhum popup detectado em 5 segundos. Tirando screenshot da página atual.',
      );
      // Se não houver popup em 5 segundos, tira screenshot da página principal
      // (ou do iframe, conforme sua necessidade)
      // Aqui vamos tirar screenshot da página inteira
      const screenshotPath = `screenshots/prefeitura-manaus-${Date.now()}.png`;
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`[Prefeitura Manaus] Screenshot tirado: ${screenshotPath}`);
      return screenshotPath;
    }
  }

  /**
   * Baixa a imagem do captcha utilizando o objeto Request do page.
   */
  private async downloadCaptchaImage(
    captchaSrc: string,
    page: Page,
  ): Promise<Buffer> {
    // Se a URL for relativa, converte para absoluta
    const absoluteUrl = captchaSrc.startsWith('http')
      ? captchaSrc
      : new URL(captchaSrc, this.url).toString();

    const response = await page.request.get(absoluteUrl);
    if (!response.ok()) {
      throw new Error(`Falha ao baixar captcha: HTTP ${response.status()}`);
    }
    // Obtém o Buffer da resposta
    const buffer = await response.body();
    return buffer;
  }
}

