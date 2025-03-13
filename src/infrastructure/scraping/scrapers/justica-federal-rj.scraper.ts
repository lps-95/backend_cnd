import fs from 'fs-extra';
import path from 'path';
import { ElementHandle, Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Mapeia o nome "externo" para o nome real do dropdown.
 * Ex.: "Certidão Nada Consta - Criminal" → "Certidão Judicial Criminal"
 */
const CERTIFICATE_MAP: Record<string, string> = {
  'Certidão Nada Consta - Criminal': 'Certidão Judicial Criminal',
  'Certidão Nada Consta - Cível': 'Certidão Judicial Cível',
};

export class JusticaFederalRJScraper implements IScraper {
  /**
   * @param cnpj CNPJ da empresa.
   * @param certificate Texto da certidão (ex.: "Certidão Nada Consta - Criminal").
   */
  async execute(
    page: Page,
    cnpj: string,
    certificate: string,
  ): Promise<string> {
    if (!certificate) {
      throw new Error('Tipo de certidão não informado.');
    }

    // Converte a certidão externa para a do dropdown, se houver mapeamento.
    const mappedCertificate = CERTIFICATE_MAP[certificate] || certificate;

    console.log(`🌎 Acessando site da Justiça Federal do RJ...`);
    await page.goto(
      'https://certidoes.trf2.jus.br/certidoes/#/principal/solicitar',
      { waitUntil: 'domcontentloaded', timeout: 60000 },
    );

    // Polyfill para garantir que $x retorne ElementHandle[]
    if (typeof (page as any).$x !== 'function') {
      (page as any).$x = async (expression: string) => {
        const handle = await page.evaluateHandle((expr: string) => {
          const results: Node[] = [];
          const query = document.evaluate(
            expr,
            document,
            null,
            XPathResult.ORDERED_NODE_ITERATOR_TYPE,
            null,
          );
          let node: Node | null;
          while ((node = query.iterateNext())) {
            results.push(node);
          }
          return results;
        }, expression);
        const properties = await handle.getProperties();
        const elementHandles: ElementHandle<Node>[] = [];
        for (const property of properties.values()) {
          const element = property.asElement();
          if (element) {
            elementHandles.push(element);
          }
        }
        return elementHandles;
      };
    }

    console.log(`✅ Página carregada! Selecionando o tipo de certidão...`);

    // 1️⃣ Abrir o dropdown de seleção (clicando no input readonly)
    const tipoCertidaoInputSelector = 'input[name="tipoCertidao"]';
    await page.waitForSelector(tipoCertidaoInputSelector, { timeout: 20000 });
    await page.click(tipoCertidaoInputSelector);
    await sleep(1000);

    // 2️⃣ Selecionar a opção correta usando o valor real do dropdown (em minúsculas)
    const certificateNormalized = mappedCertificate.toLowerCase();
    const optionXPath = `//button[contains(
      translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'),
      "${certificateNormalized}"
    )]`;

    const [optionButton] = (await (page as any).$x(
      optionXPath,
    )) as ElementHandle<Node>[];
    if (!optionButton) {
      throw new Error(
        `❌ Opção "${mappedCertificate}" não encontrada no dropdown.`,
      );
    }
    console.log(`✅ Opção "${mappedCertificate}" encontrada! Clicando...`);
    await page.evaluate((el: Node) => {
      (el as HTMLElement).click();
    }, optionButton);
    await sleep(1000);

    console.log(`✅ Certidão "${mappedCertificate}" selecionada!`);

    // 3️⃣ Preencher o campo de CPF/CNPJ
    const identificacaoSelector = '#identificacao';
    await page.waitForSelector(identificacaoSelector, { timeout: 20000 });
    console.log(`✍️ Preenchendo CPF/CNPJ...`);
    await page.type(identificacaoSelector, cnpj);

    // 4️⃣ Submeter o formulário: procurar o botão "EMITIR CERTIDÃO"
    const emitirButtonXPath = `//button[.//div[contains(@class, 'md-button-content') and contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'emitir certidão')]]`;
    const [emitirButton] = (await (page as any).$x(
      emitirButtonXPath,
    )) as ElementHandle<Node>[];
    if (!emitirButton) {
      throw new Error('❌ Botão "EMITIR CERTIDÃO" não encontrado.');
    }
    console.log('🚀 Emitindo certidão...');
    await page.evaluate((el: Node) => {
      (el as HTMLElement).click();
    }, emitirButton);

    // 5️⃣ Aguarda a navegação ou tempo extra (em caso de timeout)
    try {
      await page.waitForNavigation({
        waitUntil: 'domcontentloaded',
        timeout: 90000,
      });
    } catch (error) {
      console.warn(
        '⚠️ Timeout ao aguardar a navegação. Prosseguindo para download...',
      );
    }

    console.log(
      '✅ Formulário enviado! Aguardando botão de download da certidão...',
    );

    // 6️⃣ Aguardar o botão de download por 5s.
    const downloadButtonSelector = 'a[href*="certidao"]';
    try {
      await page.waitForSelector(downloadButtonSelector, { timeout: 5000 });
      console.log('📥 Botão de download encontrado!');
    } catch (error) {
      // Se não encontrar em 5s, tira screenshot e lança erro.
      console.log(
        '❌ Botão de download não apareceu em 5s. Tirando screenshot...',
      );
      const screenshotDir = path.resolve(__dirname, '../../../temp');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `download_unavailable_${Date.now()}.png`,
      );
      await page.screenshot({ path: screenshotPath, fullPage: true });
      throw new Error(
        `❌ O botão de download não apareceu no tempo previsto. Screenshot salvo em: ${screenshotPath}`,
      );
    }

    // 7️⃣ Configurar o comportamento de download e clicar para baixar
    const downloadPath = path.resolve(
      __dirname,
      '../../../certidoes',
      `${cnpj}_${Date.now()}_${mappedCertificate.replace(/\s+/g, '_')}.pdf`,
    );
    const client = await page.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: path.dirname(downloadPath),
    });
    await page.click(downloadButtonSelector);

    // 8️⃣ Aguarda o arquivo ser baixado
    let downloadSuccess = false;
    for (let i = 0; i < 10; i++) {
      await sleep(3000);
      if (fs.existsSync(downloadPath)) {
        downloadSuccess = true;
        break;
      }
    }
    if (!downloadSuccess) {
      throw new Error('❌ O arquivo PDF não foi baixado a tempo.');
    }
    console.log(
      `✅ Certidão "${mappedCertificate}" baixada com sucesso: ${downloadPath}`,
    );
    return downloadPath;
  }
}

