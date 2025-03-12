import { Page } from 'puppeteer';

export interface IScraper {
  execute(page: Page, cnpj: string): Promise<string>;
}

