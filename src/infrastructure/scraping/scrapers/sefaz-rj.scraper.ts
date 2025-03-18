import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../interfaces/scraper.interface';
import type { ScraperConfig } from '../configs/orgaos.config';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class SefazRjScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-RJ: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    const documentoSanitizado = cnpj.replace(/\D/g, '');
    let inputSelector: string;
    const isPJ = documentoSanitizado.length === 14;

    if (isPJ) {
      const radioSelector = 'label[for="cnpj"]';
      try {
        await page.waitForSelector(radioSelector, { timeout: 5000 });
        console.log('🔘 Selecionando radiobutton Pessoa Jurídica');
        await page.click(radioSelector);
        // Aguarda o DOM atualizar com o novo input
        await sleep(5500);
      } catch (error) {
        console.warn(`⚠️ Erro ao selecionar radiobutton para PJ: ${error}`);
        return 'Erro: Radiobutton para Pessoa Jurídica não encontrado.';
      }
      // Para PJ, usa o seletor baseado no formcontrolname
      inputSelector = 'input[pinputtext][formcontrolname="cnpj"]';
    } else {
      // Se for CPF (caso necessário)
      const radioSelector = 'label[for="cpf"]';
      try {
        await page.waitForSelector(radioSelector, { timeout: 5000 });
        console.log('🔘 Selecionando radiobutton Pessoa Física');
        await page.click(radioSelector);
        await sleep(5500);
      } catch (error) {
        console.warn(`⚠️ Erro ao selecionar radiobutton para PF: ${error}`);
        return 'Erro: Radiobutton para Pessoa Física não encontrado.';
      }
      inputSelector = 'input[pinputtext][formcontrolname="cpf"]';
    }

    try {
      await page.waitForSelector(inputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo documento: ${documentoSanitizado}`);

      // Limpa o campo
      await page.click(inputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);
      await page.fill(inputSelector, '');
      await sleep(500);

      // Digita caractere por caractere
      for (const char of documentoSanitizado) {
        await page.keyboard.type(char);
      }

      // Verifica se o valor foi inserido corretamente, removendo a máscara
      let valorDigitado = await page.inputValue(inputSelector);
      let valorSemMascara = valorDigitado.replace(/\D/g, '');
      console.log(`🔍 Valor final inserido (sem máscara): ${valorSemMascara}`);

      const maxTentativas = 10;
      let tentativas = 0;
      while (
        valorSemMascara !== documentoSanitizado &&
        tentativas < maxTentativas
      ) {
        await sleep(500);
        valorDigitado = await page.inputValue(inputSelector);
        valorSemMascara = valorDigitado.replace(/\D/g, '');
        console.log(`🔄 Verificação ${tentativas + 1}: ${valorSemMascara}`);
        tentativas++;
      }
      if (valorSemMascara !== documentoSanitizado) {
        throw new Error(
          `Campo não preenchido completamente. Esperado: ${documentoSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
      console.log(
        '✅ Campo totalmente preenchido. Aguardando 2 segundos para estabilização.',
      );
      await sleep(2000);
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir documento: ${error}`);
      return 'Erro: Campo de documento não encontrado ou preenchido incorretamente.';
    }

    // Força o clique no botão "Enviar" removendo o atributo "disabled"
    const submitButtonSelector = 'button[type="submit"]';
    try {
      await page.waitForSelector(submitButtonSelector, { timeout: 10000 });
      await page.evaluate((selector) => {
        const btn = document.querySelector(selector) as HTMLButtonElement;
        if (btn && btn.disabled) {
          btn.removeAttribute('disabled');
        }
      }, submitButtonSelector);
      console.log('🔍 Clicando no botão "Enviar"...');
      await page.click(submitButtonSelector);
    } catch (error) {
      console.warn(
        `⚠️ Botão "Enviar" não encontrado ou não clicável: ${error}`,
      );
      return 'Erro: Botão "Enviar" não encontrado ou não habilitado.';
    }

    console.log('⏳ Aguardando resposta...');
    await page.waitForTimeout(15000);

    // Agora, clicar no botão "Baixar PDF" para baixar a certidão
    const baixarButtonSelector = 'button:has-text("Baixar PDF")';
    try {
      await page.waitForSelector(baixarButtonSelector, {
        state: 'visible',
        timeout: 15000,
      });
      console.log('✅ Botão "Baixar PDF" encontrado. Iniciando download...');

      // Configura o download e espera o evento de download
      const downloadDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(downloadDir);
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 90000 }),
        page.click(baixarButtonSelector),
      ]);

      const downloadPath = path.resolve(
        downloadDir,
        `${documentoSanitizado}_${Date.now()}_Certidao_Sefaz_RJ.pdf`,
      );
      await download.saveAs(downloadPath);
      console.log(`✅ Certidão baixada com sucesso: ${downloadPath}`);
      return downloadPath;
    } catch (error) {
      console.warn(
        '⚠️ Botão "Baixar PDF" não encontrado ou erro ao baixar a certidão.',
        error,
      );
      const html = await page.content();
      console.log('DEBUG: Conteúdo da página:', html.substring(0, 1000));
      return 'Erro: Certidão não encontrada.';
    }
  }
}

