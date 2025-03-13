import fs from 'fs-extra';
import path from 'path';
import { Frame, Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class FomentoParanaScraper implements IScraper {
  /**
   * Executa o scraper para emissão da Certidão Negativa De Débito - Municipal na Fomento Paraná.
   * @param page Instância do Puppeteer Page.
   * @param cnpj CNPJ (ou CPF) da empresa/usuário.
   * @param certificate Nome da certidão (ex.: "Certidão Negativa De Débito - Municipal").
   * @returns Caminho do arquivo (screenshot ou PDF) gerado.
   */
  async execute(
    page: Page,
    cnpj: string,
    certificate?: string,
  ): Promise<string> {
    if (!certificate) {
      certificate = 'Certidão Negativa De Débito - Municipal';
      console.warn(
        '⚠️ Tipo de certidão não informado. Usando valor padrão:',
        certificate,
      );
    }

    console.log(`🌎 Acessando site da Fomento Paraná...`);
    await page.goto('https://www.fomento.pr.gov.br/Certidao-Negativa', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    // Fechar banner de cookies, se existir
    const cookieButtonSelector = 'button[aria-label="Continuar e fechar"]';
    try {
      await page.waitForSelector(cookieButtonSelector, { timeout: 5000 });
      console.log(
        '🔔 Cookie consent detectado. Clicando em "CONTINUAR E FECHAR"...',
      );
      await page.click(cookieButtonSelector);
      await sleep(1000);
    } catch (error) {
      console.log('ℹ️ Nenhum consentimento de cookies detectado.');
    }

    // Aguarda o iframe que contém o formulário
    const iframeSelector = 'iframe';
    try {
      await page.waitForSelector(iframeSelector, { timeout: 15000 });
    } catch (error) {
      throw new Error('❌ iframe não encontrado.');
    }
    const frames = page.frames();
    let targetFrame: Frame | null = null;
    for (const frame of frames) {
      if (frame.url().includes('certidaoNegativa.do?action=iniciarProcesso')) {
        targetFrame = frame;
        break;
      }
    }
    if (!targetFrame) {
      throw new Error('❌ iframe com a URL esperada não encontrado.');
    }
    console.log('✅ iframe encontrado, acessando conteúdo do frame.');

    // Preencher o campo de CPF/CNPJ dentro do frame
    const cpfCnpjSelector = '#cpfCnpj';
    try {
      await targetFrame.waitForSelector(cpfCnpjSelector, { timeout: 30000 });
    } catch (error) {
      // Para capturar o conteúdo do frame, tiramos um screenshot do próprio iframe
      const iframeElement = await page.$(iframeSelector);
      const errorScreenshot = path.resolve(
        __dirname,
        '../../../temp/fomento_input_error.png',
      );
      if (iframeElement) {
        await iframeElement.screenshot({ path: errorScreenshot });
      } else {
        await page.screenshot({ path: errorScreenshot, fullPage: true });
      }
      throw new Error(
        `Elemento ${cpfCnpjSelector} não encontrado em 30s. Screenshot salvo em: ${errorScreenshot}`,
      );
    }
    await targetFrame.type(cpfCnpjSelector, cnpj);

    // Clicar no botão "Pesquisar" dentro do frame
    const pesquisarSelector = '#btnPesquisar';
    try {
      await targetFrame.waitForSelector(pesquisarSelector, { timeout: 20000 });
    } catch (error) {
      const iframeElement = await page.$(iframeSelector);
      const errorScreenshot = path.resolve(
        __dirname,
        '../../../temp/fomento_btn_error.png',
      );
      if (iframeElement) {
        await iframeElement.screenshot({ path: errorScreenshot });
      } else {
        await page.screenshot({ path: errorScreenshot, fullPage: true });
      }
      throw new Error(
        `Botão ${pesquisarSelector} não encontrado. Screenshot salvo em: ${errorScreenshot}`,
      );
    }
    console.log('🚀 Clicando no botão Pesquisar...');
    await targetFrame.evaluate((selector) => {
      const btn = document.querySelector(selector) as HTMLElement;
      if (btn) {
        btn.scrollIntoView({ block: 'center' });
        btn.click();
      }
    }, pesquisarSelector);

    // Aguarda que o resultado seja carregado (ajuste conforme necessário)
    try {
      await targetFrame.waitForSelector('#resultadoCertidao', {
        timeout: 30000,
      });
      console.log('✅ Resultado encontrado na tela!');
    } catch (error) {
      console.warn(
        '⚠️ Resultado não apareceu em 30s. Prosseguindo mesmo assim...',
      );
    }

    // Capturar um screenshot do resultado (da página inteira)
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpj}_${Date.now()}_${certificate.replace(/\s+/g, '_')}.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salvo: ${screenshotPath}`);

    return screenshotPath;
  }
}

