import fs from 'fs-extra';
import path from 'path';
import { Browser, Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class SefazBaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, documento: string): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-BA: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await page.setViewport({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // 🔹 Sanitizar CNPJ (remover caracteres especiais)
    const cnpjSanitizado = documento.replace(/\D/g, '');

    // Seletores reais do site
    const cnpjInputSelector = '#PHConteudo_TxtNumCNPJ';
    const submitButtonSelector = '#PHConteudo_btnImprimir';

    try {
      await page.waitForSelector(cnpjInputSelector, { timeout: 5000 });

      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);
      await page.click(cnpjInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);

      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }

      // 🔹 Verificar se o CNPJ foi digitado corretamente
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

    // **Capturar a nova aba aberta**
    const browser = page.browser() as Browser;
    const pagesBefore = await browser.pages(); // Páginas abertas antes do clique
    let newTab: Page | undefined; // 🔹 Definindo `newTab` no escopo global

    try {
      console.log('🔍 Clicando no botão "Imprimir" e aguardando nova aba...');
      await page.click(submitButtonSelector);

      // 🔹 Esperar a nova aba abrir
      for (let i = 0; i < 20; i++) {
        const pagesNow = await browser.pages();
        newTab = pagesNow.find((p) => !pagesBefore.includes(p));
        if (newTab) break;
        await sleep(500);
      }

      if (!newTab) {
        throw new Error('Erro: A nova aba com a certidão não foi detectada.');
      }

      console.log('✅ Nova aba detectada! Aguardando carregamento...');
      await newTab.bringToFront();

      // 🔹 Esperar que o `iframe` carregue (tempo máximo de 15s)
      await newTab.waitForSelector('iframe', { timeout: 15000 });

      // 🔹 Capturar a URL da nova aba
      const newTabUrl = newTab.url();
      console.log(`🔗 URL da nova aba: ${newTabUrl}`);

      // 🔹 Criar diretório para salvar prints
      const screenshotDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `${cnpjSanitizado}_${Date.now()}_Certidao_Sefaz_BA.png`,
      );

      // **Tirar print da nova aba inteira (evita problemas com `iframe`)**
      await newTab.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`✅ Screenshot salvo: ${screenshotPath}`);

      return screenshotPath;
    } catch (error) {
      console.warn(`⚠️ Erro ao processar a nova aba: ${error}`);

      // **Se der erro, ainda captura a tela para debugging**
      if (newTab) {
        const errorScreenshot = path.resolve(
          __dirname,
          '../../../certidoes',
          `${cnpjSanitizado}_${Date.now()}_Erro_Sefaz_BA.png`,
        );

        await newTab.screenshot({ path: errorScreenshot, fullPage: true });
        console.log(`📸 Screenshot de erro salva: ${errorScreenshot}`);
      }

      return 'Erro: Não foi possível capturar a certidão.';
    }
  }
}

