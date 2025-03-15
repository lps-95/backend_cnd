import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

export class PgmRioScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🌎 Acessando o site da PGM-RIO: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('[PGM-RIO] Página carregada!');

    // 1️⃣ Aguarda o elemento do tipo de contribuinte
    try {
      await page.waitForSelector('#CDYN_35', {
        state: 'visible',
        timeout: 20000,
      });
      console.log('[PGM-RIO] Select encontrado: #CDYN_35');
    } catch (error) {
      throw new Error(
        '[PGM-RIO] ❌ Erro: Select de tipo de contribuinte não encontrado.',
      );
    }

    // 2️⃣ Define se é CPF ou CNPJ
    const numericDoc = cnpj.replace(/\D/g, '');
    const tipoContribuinte = numericDoc.length === 11 ? 'PF' : 'PJ';
    console.log(
      `[PGM-RIO] Tipo de contribuinte detectado: ${tipoContribuinte}`,
    );

    // 3️⃣ Seleciona Pessoa Física (PF) ou Pessoa Jurídica (PJ)
    await page.selectOption('#CDYN_35', { value: tipoContribuinte });
    console.log(
      `[PGM-RIO] Tipo de contribuinte selecionado: ${tipoContribuinte}`,
    );

    // 4️⃣ Preenche os campos obrigatórios
    await page.fill('#F_67', 'Empresa Exemplo'); // Razão Social
    await page.fill('#F_73', cnpj); // CNPJ/CPF
    console.log('[PGM-RIO] Campos preenchidos!');

    // 5️⃣ Clica no botão "Avançar"
    try {
      await page.waitForSelector('#B_136', {
        state: 'visible',
        timeout: 15000,
      });
      await page.click('#B_136');
      console.log('[PGM-RIO] ✅ Botão "Avançar" clicado!');
    } catch (error) {
      throw new Error('[PGM-RIO] ❌ Erro ao clicar no botão "Avançar".');
    }

    // 6️⃣ Aguarda a próxima tela e captura o resultado
    await page.waitForTimeout(5000); // Delay para garantir que a página carregue
    const screenshotPath = `screenshots/pgm-rio-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[PGM-RIO] 📸 Screenshot salvo: ${screenshotPath}`);

    return screenshotPath;
  }
}

