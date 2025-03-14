import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';
import { solveRecaptchaV2 } from '../solvers/recaptcha2captcha';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class PrefeituraCuritibaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(
    page: Page,
    documento: string,
    certificate: string,
  ): Promise<string> {
    console.log(`🌎 Acessando Prefeitura de Curitiba: ${this.url}`);
    await page.goto(this.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Página carregada e resolução ajustada.');

    // 1) Sanitizar CNPJ
    const cnpjSanitizado = documento.replace(/\D/g, '');

    // 2) Preencher o campo #DocumentoCnpj
    try {
      await page.waitForSelector('#DocumentoCnpj', {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);
      await page.fill('#DocumentoCnpj', '');
      for (const char of cnpjSanitizado) {
        await page.keyboard.type(char, { delay: 100 });
      }
      const valorDigitado = await page.inputValue('#DocumentoCnpj');
      if (valorDigitado.replace(/\D/g, '') !== cnpjSanitizado) {
        throw new Error(
          `CNPJ incorreto. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`,
        );
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro: Campo CNPJ não encontrado ou preenchido incorretamente.';
    }

    // 3) Resolver reCAPTCHA v2 via 2Captcha
    try {
      const twoCaptchaApiKey = process.env.TWO_CAPTCHA_API_KEY || '';
      if (!twoCaptchaApiKey) {
        console.warn(
          '⚠️ 2Captcha API Key não configurada. Prosseguindo sem resolver captcha...',
        );
      } else {
        // Ajuste a siteKey conforme a da página
        const siteKey = '6LcAXtUqAAAAAMGc74x-0Yqc1JgUYSF-oFlR5zwe';
        const pageUrl = page.url();
        console.log('🛑 Tentando resolver reCAPTCHA v2 via 2Captcha...');
        const recaptchaToken = await solveRecaptchaV2(
          twoCaptchaApiKey,
          siteKey,
          pageUrl,
        );

        // Injetar token
        await page.evaluate((token: string) => {
          const recaptchaTextarea = document.getElementById(
            'g-recaptcha-response',
          ) as HTMLTextAreaElement;
          if (recaptchaTextarea) {
            recaptchaTextarea.value = token;
          }
        }, recaptchaToken);
        console.log('✅ Token reCAPTCHA injetado!');
        await sleep(1500);
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao resolver reCAPTCHA: ${error}`);
    }

    // 4) Clicar no botão "Gerar Certidão"
    const gerarButtonSelector = '#btnSolicitar';
    try {
      await page.waitForSelector(gerarButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Clicando em "Gerar Certidão"...');
    } catch (error) {
      console.warn(`⚠️ Botão "Gerar Certidão" não encontrado: ${error}`);
      return 'Erro: Botão "Gerar Certidão" não encontrado.';
    }

    // Pasta para salvar PDFs e screenshots
    const downloadDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(downloadDir);

    // 5) Clicar e verificar se surge modal "Já existe certidão Emitida"
    await page.click(gerarButtonSelector);
    await sleep(1000);

    const modalExistenteSelector = '#modalGerarEmitirCertidao';
    try {
      await page.waitForSelector(modalExistenteSelector, {
        state: 'visible',
        timeout: 3000,
      });
      console.log(
        'ℹ️ Detectado modal de "Já existe certidão Emitida". Escolhendo visualizar...',
      );
      // Botão "Visualizar Certidão Existente"
      const visualizarBtn = '#btnEmitirSegundaVia';
      // Ou se quiser "Gerar Nova Certidão": const gerarNovaBtn = '#btnGerarNovaCertidao';
      try {
        await page.click(visualizarBtn);
        await sleep(1000);
      } catch (error) {
        console.warn(
          `⚠️ Não foi possível clicar em "Visualizar Certidão Existente": ${error}`,
        );
      }
    } catch {
      console.log(
        'ℹ️ Não apareceu modal de "Já existe certidão". Prosseguindo fluxo normal...',
      );
    }

    // 6) Esperar listagem de certidões e clicar no botão "Visualizar"
    const visualizarCertidaoSelector =
      '.btn.btn-success[data-action="imprimir"]';
    try {
      await page.waitForSelector(visualizarCertidaoSelector, {
        state: 'visible',
        timeout: 10000,
      });
      console.log('🔍 Encontrado botão "Visualizar" na listagem. Clicando...');
      await page.click(visualizarCertidaoSelector);
      await sleep(1000);
    } catch (error) {
      console.warn(
        `⚠️ Não foi possível localizar o botão "Visualizar": ${error}`,
      );
      const fallbackListPath = path.resolve(
        downloadDir,
        `${cnpjSanitizado}_${Date.now()}_ListagemFallback.png`,
      );
      await page.screenshot({ path: fallbackListPath, fullPage: true });
      return 'Erro: Não foi possível localizar o botão "Visualizar".';
    }

    // 7) Esperar modal final com botão "Baixar"
    const baixarButtonSelector =
      '.btn.btnEventoPmc.bootstrap4-dialog-button.btn-block:has-text("Baixar")';
    try {
      await page.waitForSelector(baixarButtonSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('🔍 Botão "Baixar" encontrado no modal final. Clicando...');
    } catch (error) {
      console.warn(`⚠️ Botão "Baixar" não detectado: ${error}`);
      // Tira screenshot como fallback
      const fallbackPath = path.resolve(
        downloadDir,
        `${cnpjSanitizado}_${Date.now()}_ModalFallback.png`,
      );
      await page.screenshot({ path: fallbackPath, fullPage: true });
      return 'Erro: Botão "Baixar" não encontrado.';
    }

    // 8) Tentar download ao clicar em "Baixar"
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }).catch(() => null),
        page.click(baixarButtonSelector),
      ]);
      if (download) {
        const pdfPath = path.resolve(
          downloadDir,
          `${cnpjSanitizado}_${Date.now()}_Certidao_Curitiba.pdf`,
        );
        await download.saveAs(pdfPath);
        console.log(`✅ PDF baixado com sucesso: ${pdfPath}`);
        return pdfPath;
      } else {
        console.warn(
          '⚠️ Download não disparado ao clicar em "Baixar". Tentando fallback...',
        );
        // Se não gerou download, tirar screenshot
        const fallbackPath = path.resolve(
          downloadDir,
          `${cnpjSanitizado}_${Date.now()}_NoDownload_Curitiba.png`,
        );
        await page.screenshot({ path: fallbackPath, fullPage: true });
        return 'Erro: Não foi possível baixar a certidão.';
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao clicar em "Baixar": ${error}`);
      return 'Erro: Falha ao baixar o PDF.';
    }
  }
}

