import type { Page } from 'playwright';

export interface IScraper {
  execute(page: Page, cnpj: string, certificate: string): Promise<string>;
}
