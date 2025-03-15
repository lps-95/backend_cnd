import { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
// Importe sua função de resolução de captcha, se estiver implementada
// import { solveCaptcha2Captcha } from '../solvers/captchaSolver';

export class PgmRioScraper implements IScraper {
  // A URL é injetada via ScraperFactory (veja o config)
  constructor(private readonly url: string) {}

  async execute(
    page: Page,
    document: string,
    certificate: string,
  ): Promise<string> {
    console.log('[PGM-RIO] Iniciando scraper. Doc:', document);

    // Navegar até a URL configurada
    await page.goto(this.url, { waitUntil: 'networkidle', timeout: 60000 });
    console.log('[PGM-RIO] Página carregada.');

    // Verifica se o <select> com o id "CDYN_35" está visível.
    try {
      await page.waitForSelector('#CDYN_35', {
        state: 'visible',
        timeout: 60000,
      });
      console.log('[PGM-RIO] Elemento select #CDYN_35 encontrado.');
    } catch (error) {
      throw new Error(`Elemento select #CDYN_35 não encontrado: ${error}`);
    }

    // Determina o tipo de contribuinte com base no documento:
    // Se tiver mais de 11 dígitos, consideramos Pessoa Jurídica (PJ); caso contrário, Pessoa Física (PF).
    const numericDoc = document.replace(/\D/g, '');
    const tipoContribuinte = numericDoc.length > 11 ? 'PJ' : 'PF';
    console.log('[PGM-RIO] Tipo detectado:', tipoContribuinte);

    // Seleciona a opção correta no <select>.
    // Certifique-se de que as opções possuem valores "PF" e "PJ" conforme o HTML.
    await page.selectOption('#CDYN_35', { value: tipoContribuinte });
    console.log('[PGM-RIO] Opção selecionada:', tipoContribuinte);

    // Preenche o campo da razão social.
    // O valor deve vir do token/JWT; aqui usamos um valor de exemplo.
    const companyName = 'Nome da Empresa Exemplo';
    await page.fill('#F_67', companyName);
    console.log('[PGM-RIO] Razão social preenchida.');

    // Preenche o campo do documento (CPF ou CNPJ).
    await page.fill('#F_73', document);
    console.log('[PGM-RIO] Documento preenchido.');

    // Resolver o captcha (se existir)
    // Exemplo:
    // 1. Capturar a imagem do captcha – supondo que o seletor da imagem seja "#IO_126 img"
    // 2. Obter o buffer da imagem
    // 3. Resolver via 2Captcha
    // 4. Preencher o campo de código do captcha (#F_128)
    /*
    try {
      const captchaElement = await page.waitForSelector('#IO_126 img', { state: 'visible', timeout: 30000 });
      const captchaBuffer = await captchaElement.screenshot();
      const captchaSolution = await solveCaptcha2Captcha(captchaBuffer);
      await page.fill('#F_128', captchaSolution);
      console.log('[PGM-RIO] Captcha preenchido com:', captchaSolution);
    } catch (captchaError) {
      console.warn('[PGM-RIO] Erro na resolução do captcha:', captchaError);
      // Dependendo do fluxo, você pode optar por uma intervenção manual
    }
    */

    // Clique no botão "Avançar" – ajuste o seletor conforme necessário (neste exemplo, usamos "#B_136")
    try {
      await page.waitForSelector('#B_136', {
        state: 'visible',
        timeout: 30000,
      });
      await page.click('#B_136');
      console.log('[PGM-RIO] Botão "Avançar" clicado.');
    } catch (error) {
      throw new Error(`Erro ao clicar no botão "Avançar": ${error}`);
    }

    // Aguarda a conclusão do fluxo e tira um screenshot da página final (ou extraia os dados desejados)
    const screenshotPath = `screenshots/pgm-rio-${Date.now()}.png`;
    await page.waitForTimeout(5000); // aguarda 5 segundos para garantir que a nova página esteja pronta
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[PGM-RIO] Screenshot tirado: ${screenshotPath}`);

    // Retorna o caminho do screenshot como "certidão gerada"
    return screenshotPath;
  }
}

