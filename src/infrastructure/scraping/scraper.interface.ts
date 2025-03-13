import { Page } from 'puppeteer';

export interface IScraper {
  execute(page: Page, cnpj: string, certificate: string): Promise<string>;
}
