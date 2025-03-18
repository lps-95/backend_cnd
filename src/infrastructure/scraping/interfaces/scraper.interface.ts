import type { Page } from 'playwright';

export interface IScraper {
  /**
   * Executa o fluxo de scraping para o órgão.
   * @param page Instância da página do Playwright.
   * @param document Documento (CNPJ ou CPF) vindo do token.
   * @param certificate Tipo de certidão.
   * @returns Uma string (ex.: caminho do screenshot ou link do certificado).
   */
  execute(
    page: Page,
    cnpj: string,
    certificate: string,
    documento?: string,
  ): Promise<string | Buffer>;
}
