import { solveCaptcha } from '@/infrastructure/scraping/captcha-2captcha-solver';
import fs from 'fs-extra';
import path from 'path';
import { Page } from 'puppeteer';
import type { IScraper } from '../scraper.interface';

export class CaixaScraper implements IScraper {
  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando site da Caixa...`);
    await page.goto(
      'https://consulta-crf.caixa.gov.br/consultacrf/pages/consultaEmpregador.jsf',
      {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      },
    );

    console.log(`✅ Página carregada! Preenchendo CNPJ...`);
    await page.waitForSelector('#mainForm\\:txtInscricao1', { timeout: 20000 });
    await page.type('#mainForm\\:txtInscricao1', cnpj);

    // ✅ Resolver CAPTCHA se necessário
    const captchaSelector = '#captchaImg_N2';
    const captchaInputSelector = '#mainForm\\:txtCaptcha';

    try {
      await page.waitForSelector(captchaSelector, { timeout: 10000 });
      console.log('🛑 Captcha encontrado! Tentando resolver...');

      const captchaPath = path.resolve(__dirname, '../../../temp/captcha.png');
      await fs.ensureDir(path.dirname(captchaPath)); // 🔹 Garante que a pasta `temp/` existe

      const captchaElement = await page.$(captchaSelector);
      if (captchaElement) {
        await captchaElement.screenshot({ path: captchaPath });
        const captchaText = await solveCaptcha(captchaPath);
        console.log(`✅ Captcha resolvido: "${captchaText}"`);
        await page.type(captchaInputSelector, captchaText);
      }
    } catch (error) {
      console.warn('⚠️ Nenhum captcha detectado. Continuando sem resolver...');
    }

    console.log('🚀 Submetendo formulário...');
    await page.click('#mainForm\\:btnConsultar');

    // 🔄 Aguarda o botão de emissão da certidão como confirmação
    const certidaoButtonSelector = '[id^="btnEmitirCertidao_"]';
    try {
      await page.waitForSelector(certidaoButtonSelector, { timeout: 30000 });
      console.log('✅ Botão da certidão encontrado! Clicando...');
      await page.click(certidaoButtonSelector);
    } catch (error) {
      console.warn(
        '⚠️ Botão da certidão não encontrado após o envio do formulário.',
      );
    }

    // 🔄 Pequeno delay para garantir que a página carregue totalmente
    await new Promise((res) => setTimeout(res, 3000));

    // 📸 Capturar a tela da certidão
    const screenshotDir = path.resolve(__dirname, '../../../certidoes');
    await fs.ensureDir(screenshotDir); // 🔹 Garante que a pasta `certidoes/` existe

    const screenshotPath = path.resolve(
      screenshotDir,
      `${cnpj}_${Date.now()}_screenshot.png`,
    );
    await page.screenshot({ path: screenshotPath, fullPage: true });

    console.log('✅ Screenshot salvo:', screenshotPath);
    return screenshotPath;
  }
}

