import { env } from '@/config/env';
import axios from 'axios';
import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 🔹 Configuração do 2Captcha
const CAPTCHA_API_KEY = env.TWO_CAPTCHA_API_KEY;

export class SefazMgScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da Sefaz-MG: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('✅ Resolução da página ajustada.');

    // 🔹 Sanitizar CNPJ
    const cnpjSanitizado = cnpj.replace(/\D/g, '');

    // **Selecionar "CNPJ" no dropdown**
    const tipoIdentificacaoSelector = 'select[name="tipoIdentificacao"]';
    const identificacaoInputSelector = 'input[name="numeroIdentificacao"]';
    const confirmarButtonSelector = 'a[onclick*="ACAO=CONFIRMAR"]';

    try {
      await page.waitForSelector(tipoIdentificacaoSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log('📌 Selecionando CNPJ como tipo de identificação...');
      await page.selectOption(tipoIdentificacaoSelector, '3');

      await page.waitForSelector(identificacaoInputSelector, {
        state: 'visible',
        timeout: 5000,
      });
      console.log(`✍️ Inserindo CNPJ: ${cnpjSanitizado}`);

      await page.click(identificacaoInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);
      await page.keyboard.type(cnpjSanitizado, { delay: 100 });

      // 🔹 Verificar se o CNPJ foi digitado corretamente
      const valorDigitado = await page.$eval(identificacaoInputSelector, (el) =>
        (el as HTMLInputElement).value.replace(/\D/g, ''),
      );
      if (valorDigitado !== cnpjSanitizado) {
        throw new Error(`CNPJ digitado incorretamente: ${valorDigitado}`);
      }
    } catch (error) {
      console.warn(`⚠️ Erro ao inserir CNPJ: ${error}`);
      return 'Erro ao preencher CNPJ.';
    }

    // **Resolver Captcha via 2Captcha (se houver)**
    const captchaSelector = '.cf-turnstile';
    if (await page.$(captchaSelector)) {
      console.log('🔍 Captcha detectado. Resolvendo via 2Captcha...');
      const captchaSolved = await this.solveCaptcha(page);
      if (!captchaSolved) return 'Erro ao resolver o Captcha.';
    }

    // **Clicar no botão "Confirmar"**
    try {
      console.log('🔍 Clicando no botão "Confirmar"...');
      await page.click(confirmarButtonSelector);
      await sleep(5000);
    } catch (error) {
      console.warn(`⚠️ Botão "Confirmar" não encontrado.`);
      return 'Erro: Botão "Confirmar" não encontrado.';
    }

    // **Preencher endereço antes de capturar a certidão**
    const enderecoPreenchido = await this.preencherEndereco(page);
    if (!enderecoPreenchido) {
      console.warn('⚠️ Não foi possível preencher o endereço.');
      return 'Erro ao preencher o endereço.';
    }

    return await this.captureCertidao(page, cnpjSanitizado);
  }

  private async preencherEndereco(page: Page): Promise<boolean> {
    try {
      console.log('📌 Aguardando link para preencher endereço...');
      const linkInformarEndereco = 'a[name="lnkInformarEndereco"]';
      await page.waitForSelector(linkInformarEndereco, {
        state: 'visible',
        timeout: 10000,
      });
      await page.click(linkInformarEndereco);
      await sleep(5000);

      console.log('📌 Aguardando carregamento do campo de CEP...');
      const cepInputSelector = 'input[name="cep"]';
      await page.waitForSelector(cepInputSelector, {
        state: 'visible',
        timeout: 60000,
      });
      await page.waitForFunction(
        () => {
          const cepInput = document.querySelector('input[name="cep"]');
          return cepInput && (cepInput as HTMLElement).offsetParent !== null;
        },
        { timeout: 60000 },
      );

      const cepElement = await page.$(cepInputSelector);
      if (!cepElement) {
        console.warn('⚠️ Campo de CEP não encontrado.');
        return false;
      }

      console.log('✍️ Preenchendo CEP...');
      await page.click(cepInputSelector, { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await sleep(500);
      await page.keyboard.type('30140071', { delay: 100 });

      // Verificar se o CEP foi preenchido corretamente
      const valorCep = await page.$eval(
        cepInputSelector,
        (el) => (el as HTMLInputElement).value,
      );
      if (valorCep !== '30140071') {
        console.warn('⚠️ CEP não foi preenchido corretamente.');
        return false;
      }

      console.log('🔍 Clicando no botão "Pesquisar"...');
      const pesquisarCepSelector = 'a[name="pesquisarCep"]';
      await page.waitForSelector(pesquisarCepSelector, {
        state: 'visible',
        timeout: 5000,
      });
      await page.click(pesquisarCepSelector);
      await sleep(5000);

      console.log('📌 Selecionando endereço...');
      const selecionarEnderecoSelector = 'img[name="selecionarCep"]';
      await page.waitForSelector(selecionarEnderecoSelector, {
        state: 'visible',
        timeout: 5000,
      });
      await page.click(selecionarEnderecoSelector);
      await sleep(5000);

      return true;
    } catch (error) {
      console.warn(`⚠️ Erro ao preencher endereço: ${error}`);
      return false;
    }
  }

  private async solveCaptcha(page: Page): Promise<boolean> {
    try {
      console.log('🕵️‍♂️ Solicitando solução do Captcha ao 2Captcha...');
      const siteKey = '0x4AAAAAAAWaG2GvrbPIUItu';
      const pageUrl = page.url();

      const response = await axios.get(
        `http://2captcha.com/in.php?key=${CAPTCHA_API_KEY}&method=turnstile&sitekey=${siteKey}&pageurl=${pageUrl}&json=1`,
      );
      if (response.data.status !== 1) {
        console.warn(
          `⚠️ Erro na solicitação do Captcha: ${response.data.request}`,
        );
        return false;
      }

      const requestId = response.data.request;
      console.log(
        `⏳ Aguardando resposta do 2Captcha... (Request ID: ${requestId})`,
      );

      let captchaToken: string | null = null;
      for (let i = 0; i < 30; i++) {
        await sleep(3000);
        const result = await axios.get(
          `http://2captcha.com/res.php?key=${CAPTCHA_API_KEY}&action=get&id=${requestId}&json=1`,
        );
        if (result.data.status === 1) {
          captchaToken = result.data.request;
          break;
        }
      }

      if (!captchaToken) {
        console.warn('⚠️ Falha ao obter o token do Captcha.');
        return false;
      }

      console.log('✅ Captcha resolvido com sucesso! Inserindo o token...');
      await page.evaluate((token) => {
        const captchaInput = document.querySelector(
          'input[name="cf-turnstile-response"]',
        );
        if (captchaInput instanceof HTMLInputElement) {
          captchaInput.value = token;
        }
      }, captchaToken);

      return true;
    } catch (error) {
      console.warn(`⚠️ Erro ao resolver o Captcha: ${error}`);
      return false;
    }
  }

  private async captureCertidao(
    page: Page,
    cnpjSanitizado: string,
  ): Promise<string> {
    try {
      // Captura a certidão via iframe usando FrameLocator
      const iframeLocator = page.frameLocator(
        'iframe[title="Emissão de Certidão"]',
      );
      await iframeLocator.locator('body').waitFor({ timeout: 15000 });
      console.log('✅ Certidão iframe encontrada.');

      const screenshotDir = path.resolve(__dirname, '../../../certidoes');
      await fs.ensureDir(screenshotDir);
      const screenshotPath = path.resolve(
        screenshotDir,
        `${cnpjSanitizado}_${Date.now()}_Certidao_Sefaz_MG.png`,
      );

      await iframeLocator.locator('body').screenshot({ path: screenshotPath });
      console.log(`✅ Screenshot salvo: ${screenshotPath}`);

      return screenshotPath;
    } catch (error) {
      console.warn('⚠️ Certidão não encontrada.');
      const html = await page.content();
      console.log('DEBUG: Conteúdo da página:', html.substring(0, 1000));
      return 'Erro: Certidão não encontrada.';
    }
  }
}

