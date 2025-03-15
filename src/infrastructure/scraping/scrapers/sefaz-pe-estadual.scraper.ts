import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class SefazPeEstadualScraper implements IScraper {
  private extractTipoDocumento(document: string): string {
    const digits = document.replace(/\D/g, ''); // Remove caracteres não numéricos
    return digits.length === 14 ? '2' : digits.length === 11 ? '3' : '1'; // CNPJ = 14, CPF = 11
  }
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-PE: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 60000,
    });
    console.log('[SEFAZ-PE - Estadual] Página carregada.');

    // Obtém o frame interno, se necessário
    const frameInterno = page.frame({ name: 'nomeDoFrame' }) || page; // Ajuste o nome do frame se necessário

    // Determina o tipo de documento baseado no número de dígitos
    const tipoDocumentoValue = this.extractTipoDocumento(cnpj);

    // Espera e seleciona o tipo de documento
    await frameInterno.waitForSelector(
      `input[name="rdbTpDocumento"][value="${tipoDocumentoValue}"]`,
      { timeout: 10000 },
    );
    await frameInterno.check(
      `input[name="rdbTpDocumento"][value="${tipoDocumentoValue}"]`,
    );
    console.log(
      `[SEFAZ-PE - Estadual] Tipo de documento selecionado: ${tipoDocumentoValue}`,
    );

    // Preenche o campo de documento
    await frameInterno.fill('input[name="edtNrDocumento"]', cnpj);
    console.log('[SEFAZ-PE - Estadual] Documento preenchido.');

    // Clica no botão de submissão
    await frameInterno.click('button.g-recaptcha.botoes');
    console.log('[SEFAZ-PE - Estadual] Botão "Submeter" clicado.');

    // Aguarda resposta
    await page.waitForTimeout(10000);

    return 'Processo concluído!';
  }
}

