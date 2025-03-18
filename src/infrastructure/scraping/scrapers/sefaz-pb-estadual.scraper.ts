import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazPbEstadualScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-PB: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // 1. Acessa a página principal e aguarda carregar
    await page.goto(this.config.url, { waitUntil: 'load', timeout: 60000 });
    console.log('[SEFAZ-PB - Estadual] Página carregada.');

    // 2. Espera um tempo extra para garantir que os iframes sejam carregados
    await page.waitForTimeout(3000);

    // 3. Acessa o primeiro iframe (iframe PAI)
    await page.waitForSelector('iframe[name="iframe"]', { timeout: 30000 });
    const framePai = page.frame({ name: 'iframe' });
    if (!framePai)
      throw new Error(
        '[SEFAZ-PB - Estadual] Erro: Não foi possível acessar o iframe PAI.',
      );

    console.log('[SEFAZ-PB - Estadual] Iframe PAI acessado.');

    // 4. Dentro do iframe PAI, aguarda e acessa o iframe INTERNO
    await framePai.waitForSelector('iframe#contents', { timeout: 30000 });
    const frameInterno = framePai
      .childFrames()
      .find((frame) => frame.name() === 'contents');
    if (!frameInterno)
      throw new Error(
        '[SEFAZ-PB - Estadual] Erro: Não foi possível acessar o iframe INTERNO.',
      );

    console.log('[SEFAZ-PB - Estadual] Iframe INTERNO acessado.');

    // 5. Preenche o formulário e submete os dados
    const digits = cnpj.replace(/\D/g, '');
    let tipoDocumentoValue =
      digits.length === 14 ? '2' : digits.length === 11 ? '3' : '1';

    await frameInterno.waitForSelector(
      `input[name="rdbTpDocumento"][value="${tipoDocumentoValue}"]`,
      { timeout: 10000 },
    );
    await frameInterno.check(
      `input[name="rdbTpDocumento"][value="${tipoDocumentoValue}"]`,
    );
    await frameInterno.fill('input[name="edtNrDocumento"]', cnpj);
    await frameInterno.click('button.g-recaptcha.botoes');

    console.log('[SEFAZ-PB - Estadual] Botão "Submeter" clicado.');
    await page.waitForTimeout(10000);

    // 6. Aguarda o iframe da certidão carregar
    console.log('[SEFAZ-PB - Estadual] Aguardando o carregamento do PDF...');
    const iframeCertidaoElement = await page
      .waitForSelector('iframe.wrapper', { timeout: 60000 })
      .catch(() => null);
    if (!iframeCertidaoElement)
      throw new Error(
        '[SEFAZ-PB - Estadual] Erro: O iframe da certidão não foi encontrado.',
      );

    const frameCertidao = await iframeCertidaoElement.contentFrame();
    if (!frameCertidao)
      throw new Error(
        '[SEFAZ-PB - Estadual] Erro: Não foi possível acessar o iframe da certidão.',
      );

    console.log('[SEFAZ-PB - Estadual] Iframe da certidão acessado.');

    // 7. Dentro do iframe da certidão, aguarda e acessa o segundo iframe
    await frameCertidao.waitForSelector('iframe#contents', { timeout: 30000 });
    const framePDF = frameCertidao
      .childFrames()
      .find((frame) => frame.name() === 'contents');
    if (!framePDF)
      throw new Error(
        '[SEFAZ-PB - Estadual] Erro: Não foi possível acessar o iframe do PDF.',
      );

    console.log('[SEFAZ-PB - Estadual] Iframe do PDF acessado.');

    // 8. Aguarda o `<embed>` do PDF ser carregado corretamente
    console.log(
      '[SEFAZ-PB - Estadual] Aguardando carregamento do embed do PDF...',
    );

    const embedElement = await framePDF.waitForSelector(
      'embed[type="application/pdf"], embed[internalid], embed[name]',
      { timeout: 30000 },
    );

    if (!embedElement)
      throw new Error(
        '[SEFAZ-PB - Estadual] Erro: O elemento do PDF não foi encontrado.',
      );

    console.log('[SEFAZ-PB - Estadual] PDF carregado. Tirando screenshot...');

    // 9. Captura um screenshot apenas do PDF
    const screenshotPath = `screenshots/sefaz-pb-estadual-certidao-${Date.now()}.png`;
    await embedElement.screenshot({ path: screenshotPath });

    console.log(
      `[SEFAZ-PB - Estadual] Screenshot da certidão tirado: ${screenshotPath}`,
    );

    return screenshotPath;
  }
}

