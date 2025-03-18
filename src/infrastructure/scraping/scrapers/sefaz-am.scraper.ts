import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

function formatCNPJ(cnpj: string): string {
  const numeric = cnpj.replace(/\D/g, '');
  return numeric.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5',
  );
}

export class SefazAmScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-AM: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    // 1. Navega até a URL principal
    await page.goto(this.config.url, { waitUntil: 'networkidle' });
    console.log('✅ Página SEFAZ-AM carregada.');

    // 2. Formata o CNPJ para o padrão com pontuação
    const cnpjFormatado = formatCNPJ(cnpj);
    console.log(`📝 Preenchendo CPF ou CNPJ: ${cnpjFormatado}`);

    // 3. Preenche o campo
    const inputSelector = 'input#nrDocumento';
    await page.waitForSelector(inputSelector, {
      state: 'visible',
      timeout: 10000,
    });
    // Use 'type' em vez de 'fill', pois alguns scripts de máscara funcionam melhor com digitação simulada
    await page.type(inputSelector, cnpjFormatado, { delay: 50 });

    // 4. (Opcional) Marca o checkbox "CND completa" se for preciso
    //    const checkBoxSelector = '#csCompleto';
    //    await page.click(checkBoxSelector);

    // 5. Clica em "Emitir"
    const buttonSelector =
      'button[type="submit"][name="method"][value="emitir"]';
    await page.waitForSelector(buttonSelector, {
      state: 'visible',
      timeout: 10000,
    });
    await page.click(buttonSelector);
    console.log('📝 Clicando em "Emitir"...');

    // 6. Aguarda a geração da certidão ou o carregamento da nova tela
    //    Ajuste o tempo conforme a performance do site
    await page.waitForTimeout(5000);

    // 7. Tira screenshot da página
    const screenshotPath = `screenshots/sefaz-am-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📄 Screenshot tirado: ${screenshotPath}`);

    return screenshotPath;
  }
}

