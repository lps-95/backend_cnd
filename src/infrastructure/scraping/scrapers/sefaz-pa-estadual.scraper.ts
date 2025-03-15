import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazPaEstadualScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-PA: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // Ativando logs do navegador para debug
    page.on('console', (msg) => console.log('[BROWSER LOG]', msg.text()));
    page.on('request', (request) => console.log('[REQUEST]', request.url()));

    // 1. Acessa a página
    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 60000,
    });
    console.log('[SEFAZ-PA Estadual] Página carregada.');

    // 2. Aguarda que o formulário de validação seja carregado
    await page.waitForSelector('#frmValidaIdent', { timeout: 30000 });
    console.log('[SEFAZ-PA Estadual] Formulário de validação identificado.');

    // 3. Determina o tipo de identificação
    const digits = cnpj.replace(/\D/g, '');
    const isCPF = digits.length <= 11;
    const optionValue = isCPF ? '1' : '2';

    // 4. Seleciona a opção CPF/CNPJ
    await page.selectOption('#tipo', optionValue);
    console.log(
      `[SEFAZ-PA Estadual] Selecionado tipo: ${optionValue === '1' ? 'CPF' : 'CNPJ'}.`,
    );

    // 5. Torna visível o campo de identificação (se necessário)
    await page.evaluate(() => {
      const identDiv = document.getElementById('ident');
      if (identDiv) identDiv.style.display = 'block';
    });

    // 6. Preenche o campo de identificação
    await page.fill('#identificacao', cnpj);
    console.log(
      '[SEFAZ-PA Estadual] Campo de identificação preenchido com:',
      cnpj,
    );

    // 7. Clica no botão "Continuar"
    console.log('[SEFAZ-PA Estadual] Clicando no botão "Continuar"...');
    await page.click('#btnBusca');

    // 8. Espera um tempo antes de verificar a navegação (para evitar problemas de carregamento dinâmico)
    await page.waitForTimeout(3000);

    // 9. Verifica se houve resposta HTTP da SEFAZ-PA antes de prosseguir
    try {
      await page.waitForResponse(
        (response) =>
          response.url().includes('sefaz.pa.gov.br') &&
          response.status() === 200,
        { timeout: 60000 },
      );
      console.log('[SEFAZ-PA Estadual] Resposta do servidor recebida.');
    } catch (err) {
      console.warn(
        '[SEFAZ-PA Estadual] Timeout esperando resposta do servidor.',
        err,
      );
    }

    // 10. Aguarda o carregamento do formulário da próxima etapa
    try {
      await page.waitForSelector('form[name="frmInicial"]', { timeout: 60000 });
      console.log('[SEFAZ-PA Estadual] Formulário de emissão identificado.');
    } catch (err) {
      console.warn(
        '[SEFAZ-PA Estadual] Timeout aguardando o formulário de emissão.',
        err,
      );
      throw err; // Lança o erro para ser tratado externamente, se necessário
    }

    // 11. Clica no botão "Visualizar Certidão" e aguarda nova aba
    console.log(
      '[SEFAZ-PA Estadual] Clicando no botão "Visualizar Certidão"...',
    );
    const [newPage] = await Promise.all([
      page.context().waitForEvent('page', { timeout: 60000 }),
      page.click('input[type="submit"][value="Visualizar Certidão"]'),
    ]);
    console.log('[SEFAZ-PA Estadual] Nova página com a certidão aberta.');

    // 12. Aguarda o carregamento completo da nova página
    await newPage.waitForLoadState('networkidle', { timeout: 60000 });
    console.log('[SEFAZ-PA Estadual] Nova página completamente carregada.');

    // 13. Tira screenshot da certidão gerada
    const screenshotPath = `screenshots/sefaz-pa-estadual-certidao-${Date.now()}.png`;
    await newPage.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[SEFAZ-PA Estadual] Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}

