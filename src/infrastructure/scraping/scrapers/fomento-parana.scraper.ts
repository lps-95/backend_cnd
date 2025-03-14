import fs from 'fs-extra';
import path from 'path';
import type { Page, Frame } from 'playwright';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class FomentoParanaScraper implements IScraper {
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string, certificate?: string): Promise<string> {
    if (!certificate) {
      certificate = 'Certidão Negativa De Débito - Municipal';
      console.warn('⚠️ Tipo de certidão não informado. Usando valor padrão:', certificate);
    }

    console.log(`🌎 Acessando site da Fomento Paraná em: ${this.url}`);
    await page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    // Cookie consent
    const cookieButtonSelector = 'button[aria-label="Continuar e fechar"]';
    try {
      await page.waitForSelector(cookieButtonSelector, { state: 'visible', timeout: 5000 });
      console.log('🔔 Cookie consent detectado. Clicando em "CONTINUAR E FECHAR"...');
      await page.click(cookieButtonSelector);
      await sleep(1000);
    } catch (error) {
      console.log('ℹ️ Nenhum consentimento de cookies detectado.');
    }

    // Aguarda que o iframe esteja presente
    const iframeSelector = 'iframe';
    try {
      await page.waitForSelector(iframeSelector, { state: 'attached', timeout: 15000 });
    } catch (error) {
      throw new Error('❌ iframe não encontrado.');
    }
    
    // Itera os frames para encontrar o desejado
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

    // Aguarda e preenche o campo de CPF/CNPJ dentro do frame
    const cpfCnpjSelector = '#cpfCnpj';
    try {
      await targetFrame.waitForSelector(cpfCnpjSelector, { state: 'visible', timeout: 30000 });
    } catch (error) {
      const errorScreenshot = path.resolve(__dirname, '../../../temp/fomento_input_error.png');
      try {
        const iframeElement = await page.$(iframeSelector);
        if (iframeElement) {
          await iframeElement.screenshot({ path: errorScreenshot });
        } else {
          await page.screenshot({ path: errorScreenshot, fullPage: true });
        }
      } catch (e) {
        console.warn('Erro ao capturar screenshot de erro:', e);
      }
      throw new Error(`Elemento ${cpfCnpjSelector} não encontrado em 30s. Screenshot salvo em: ${errorScreenshot}`);
    }
    // Preencher o campo – aqui utilizamos targetFrame.type para digitar caractere a caractere
    await targetFrame.fill(cpfCnpjSelector, '');
    await targetFrame.type(cpfCnpjSelector, cnpj, { delay: 100 });

    // Aguarda o botão Pesquisar dentro do frame
    const pesquisarSelector = '#btnPesquisar';
    try {
      await targetFrame.waitForSelector(pesquisarSelector, { state: 'visible', timeout: 20000 });
    } catch (error) {
      const errorScreenshot = path.resolve(__dirname, '../../../temp/fomento_btn_error.png');
      try {
        const iframeElement = await page.$(iframeSelector);
        if (iframeElement) {
          await iframeElement.screenshot({ path: errorScreenshot });
        } else {
          await page.screenshot({ path: errorScreenshot, fullPage: true });
        }
      } catch (e) {
        console.warn('Erro ao capturar screenshot de erro:', e);
      }
      throw new Error(`Botão ${pesquisarSelector} não encontrado. Screenshot salvo em: ${errorScreenshot}`);
    }
    console.log('🚀 Clicando no botão Pesquisar...');
    // Clica no botão via evaluate para garantir que ele esteja no viewport
    await targetFrame.evaluate((selector) => {
      const btn = document.querySelector(selector) as HTMLElement;
      if (btn) {
        btn.scrollIntoView({ block: 'center' });
        btn.click();
      }
    }, pesquisarSelector);

    try {
      await targetFrame.waitForSelector('#resultadoCertidao', { state: 'visible', timeout: 30000 });
      console.log('✅ Resultado encontrado na tela!');
    } catch (error) {
      console.warn('⚠️ Resultado não apareceu em 30s. Prosseguindo mesmo assim...');
    }

    // Captura a screenshot final na página principal
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpj}_${Date.now()}_${certificate.replace(/\s+/g, '_')}.png`
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salvo: ${screenshotPath}`);

    return screenshotPath;
  }
}
