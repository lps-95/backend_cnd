import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class SefazBaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-BA: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // Sanitizar CNPJ: remove todos os caracteres não numéricos
    const cnpjSanitizado = cnpj.replace(/\D/g, '');

    // Seletores reais do site
    const cnpjInputSelector = '#PHConteudo_TxtNumCNPJ';
    const submitButtonSelector = '#PHConteudo_btnImprimir';

    try {
      await page.waitForSelector(cnpjInputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);

      // Limpa o campo e aguarda um pouco
      await page.click(cnpjInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);

      // Digita caractere por caractere
      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }

      // Verifica se o CNPJ foi digitado corretamente
      const valorDigitado = await page.$eval(cnpjInputSelector, (el) =>
        (el as HTMLInputElement).value.replace(/\D/g, ''),
      );
      console.log(`🔍 CNPJ final inserido: ${valorDigitado}`);

      if (valorDigitado !== cnpjSanitizado) {
        throw new Error(
          `CNPJ digitado incorretamente. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro: Campo CNPJ não encontrado ou preenchido incorretamente.';
    }

    // Clicar no botão "Imprimir"
    try {
      console.log('🔍 Clicando no botão "Imprimir" e aguardando nova aba...');
      await page.waitForSelector(submitButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      await page.click(submitButtonSelector);
    } catch (error) {
      console.warn(`⚠️ Botão "Imprimir" não encontrado: ${error}`);
      return 'Erro: Botão "Imprimir" não encontrado.';
    }

    // Capturar a nova aba aberta
    const context = page.context();
    const pagesBefore = context.pages();
    let newTab: Page | undefined;
    for (let i = 0; i < 20; i++) {
      const pagesNow = context.pages();
      newTab = pagesNow.find((p) => !pagesBefore.includes(p)) as unknown as
        | Page
        | undefined;
      if (newTab) break;
      await sleep(500);
    }
    if (!newTab) {
      throw new Error('Erro: A nova aba com a certidão não foi detectada.');
    }
    console.log('✅ Nova aba detectada! Aguardando carregamento...');
    await newTab.bringToFront();
    await sleep(5000);

    const newTabUrl = newTab.url();
    console.log(`🔗 URL da nova aba: ${newTabUrl}`);

    // Criar diretório para salvar prints
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpjSanitizado}_${Date.now()}_Certidao_Sefaz_BA.png`,
    );

    // Converte newTab para o tipo correto usando "as unknown as Page"
    const newTabPage = newTab as unknown as Page;
    await newTabPage.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salvo: ${screenshotPath}`);

    return screenshotPath;
  }
}

