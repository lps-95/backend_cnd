import fs from 'fs-extra';
import path from 'path';
import type { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

interface AuthenticatedUser {
  employees: {
    company: {
      cnpj?: string;
    };
  }[];
}

export class SefazPrEstadualScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpjOrUser: string | AuthenticatedUser,
    certificate?: string,
    documento?: string,
  ): Promise<string> {
    console.log(`🌎 Acessando SEFAZ-PR: ${this.config.url}`);

    // 🛠️ Se for um objeto de usuário, extrai o CNPJ
    const document =
      typeof cnpjOrUser === 'string'
        ? cnpjOrUser
        : cnpjOrUser.employees?.[0]?.company?.cnpj;

    if (!document) {
      throw new Error(
        '⚠️ Nenhum CNPJ ou CPF encontrado para o usuário autenticado.',
      );
    }

    console.log(
      `[SEFAZ-PR] Documento extraído do usuário autenticado: ${document}`,
    );

    // Acessar a página
    try {
      await page.goto(this.config.url, {
        waitUntil: 'domcontentloaded',
        timeout: 90000, // ⏳ Aumentado para 90 segundos
      });
    } catch (error) {
      console.error('❌ Erro ao carregar a página SEFAZ-PR:', error);
      throw new Error(
        'Não foi possível acessar a página do SEFAZ-PR. Tente novamente mais tarde.',
      );
    }

    console.log('[SEFAZ-PR] Página carregada.');

    // Identificar se é CNPJ ou CPF e preencher no campo correto
    const isCnpj = document.length > 11;
    const inputSelector = isCnpj ? '#EmissaoCnpj' : '#EmissaoCpf';

    try {
      await page.waitForSelector(inputSelector, {
        state: 'visible',
        timeout: 40000, // ⏳ Aumentado para 40 segundos
      });
      await page.fill(inputSelector, document);
      console.log(
        `[SEFAZ-PR] ${isCnpj ? 'CNPJ' : 'CPF'} preenchido: ${document}`,
      );
    } catch (error) {
      console.error('❌ Erro ao preencher o campo de documento:', error);
      throw new Error('Não foi possível preencher o CNPJ/CPF no SEFAZ-PR.');
    }

    // Clicar no botão "ENVIAR"
    try {
      await page.click('button:has-text("ENVIAR")');
      console.log('[SEFAZ-PR] Botão "ENVIAR" clicado.');
    } catch (error) {
      console.error('❌ Erro ao clicar no botão ENVIAR:', error);
      throw new Error('Não foi possível enviar a consulta no SEFAZ-PR.');
    }

    // ⏳ Aguardar a finalização do loader antes de continuar
    try {
      console.log('[SEFAZ-PR] Aguardando a finalização do loader...');
      await page.waitForSelector('.loader', {
        state: 'hidden',
        timeout: 60000,
      });
      console.log('[SEFAZ-PR] Loader finalizado.');
    } catch (error) {
      console.warn('⚠️ Loader não encontrado ou timeout atingido.');
    }

    // 🔍 **Verificar se o botão "CLIQUE AQUI" está disponível**
    try {
      console.log('[SEFAZ-PR] Aguardando a geração do link do PDF...');
      await page.waitForSelector('a[onclick*="pdfCertidaoNegativa"]', {
        state: 'visible',
        timeout: 60000,
      });

      const clickHereButton = await page.$('a[onclick*="pdfCertidaoNegativa"]');
      if (clickHereButton) {
        console.log('[SEFAZ-PR] Link "CLIQUE AQUI" encontrado. Obtendo URL...');
        const pdfUrl = await page.evaluate(
          (el) => el.getAttribute('onclick'),
          clickHereButton,
        );

        if (pdfUrl) {
          const cleanedPdfUrl = pdfUrl.match(/action='([^']+)'/);
          if (cleanedPdfUrl && cleanedPdfUrl[1]) {
            const fullPdfUrl = new URL(cleanedPdfUrl[1], this.config.url).href;
            console.log(`[SEFAZ-PR] PDF gerado com sucesso: ${fullPdfUrl}`);

            // 📂 **Abrir o PDF em uma nova aba**
            const pdfPage = await page.context().newPage();
            await pdfPage.goto(fullPdfUrl, {
              waitUntil: 'load',
              timeout: 60000,
            });

            console.log('[SEFAZ-PR] PDF carregado na nova aba.');

            // 📸 **Capturar screenshot do PDF**
            const screenshotDir = path.resolve(__dirname, '../../../certidoes');
            await fs.ensureDir(screenshotDir);
            const screenshotPath = path.resolve(
              screenshotDir,
              `${document}_${Date.now()}_certidao.png`,
            );

            await pdfPage.screenshot({ path: screenshotPath, fullPage: true });

            console.log(`[SEFAZ-PR] Screenshot salva em: ${screenshotPath}`);

            // ✅ Fechar a aba do PDF
            await pdfPage.close();

            return screenshotPath;
          }
        }
      }

      console.error('❌ Erro ao extrair a URL do PDF.');
      throw new Error('Não foi possível obter a URL da certidão PDF.');
    } catch (error) {
      console.error('❌ Erro ao obter a URL do PDF:', error);
      throw new Error('Erro ao processar a emissão da certidão PDF.');
    }
  }
}

