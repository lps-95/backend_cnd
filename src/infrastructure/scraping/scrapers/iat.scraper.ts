import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { IScraper } from '../scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class IatScraper implements IScraper {
  // A URL é passada via construtor
  constructor(private readonly url: string) {}

  async execute(page: Page, cnpj: string, certificate?: string): Promise<string> {
    if (!certificate) {
      certificate = 'Certidão Negativa de Débitos Ambientais';
      console.warn('⚠️ Tipo de certidão não informado. Usando valor padrão:', certificate);
    }
    
    console.log(`🌎 Acessando site do IAT em: ${this.url}`);
    await page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    // Preencher o campo de CNPJ
    const cnpjSelector = '#cnpj';
    await page.waitForSelector(cnpjSelector, { state: 'visible', timeout: 30000 });
    console.log('✍️ Preenchendo CNPJ...');
    
    // Limpar o campo
    await page.fill(cnpjSelector, '');
    await sleep(500);
    
    // Digitar caractere por caractere (apenas números)
    const cnpjSanitizado = cnpj.replace(/\D/g, '');
    for (const char of cnpjSanitizado) {
      await page.keyboard.type(char, { delay: 100 });
    }
    
    // Verificar se o CNPJ foi digitado corretamente (removendo formatação)
    let valorDigitado = await page.inputValue(cnpjSelector);
    valorDigitado = valorDigitado.replace(/\D/g, '');
    console.log(`🔍 CNPJ final inserido (sem formatação): ${valorDigitado}`);
    
    if (valorDigitado !== cnpjSanitizado) {
      throw new Error(
        `CNPJ digitado incorretamente. Esperado: ${cnpjSanitizado}, Recebido: ${valorDigitado}`
      );
    }
    
    // Preencher o campo de nome, se existir
    const nomeSelector = '#nome';
    try {
      await page.waitForSelector(nomeSelector, { state: 'visible', timeout: 5000 });
      console.log('✍️ Preenchendo nome...');
      await page.fill(nomeSelector, 'Minha Empresa');
    } catch (error) {
      console.log('ℹ️ Campo #nome não encontrado ou não obrigatório. Prosseguindo...');
    }
    
    // Clicar no botão "Efetuar Pesquisa"
    const pesquisarSelector = 'input[type="submit"][value="Efetuar Pesquisa"]';
    await page.waitForSelector(pesquisarSelector, { state: 'visible', timeout: 20000 });
    console.log('🚀 Efetuando pesquisa...');
    await page.click(pesquisarSelector);
    
    try {
      await page.waitForSelector('#resultadoCertidao', { state: 'visible', timeout: 30000 });
      console.log('✅ Resultado encontrado!');
    } catch (error) {
      console.warn('⚠️ Resultado não apareceu em 30s. Prosseguindo...');
    }
    
    // Capturar screenshot final
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir);
    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpjSanitizado}_${Date.now()}_${certificate.replace(/\s+/g, '_')}.png`
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`✅ Screenshot salvo: ${screenshotPath}`);
    
    return screenshotPath;
  }
}
