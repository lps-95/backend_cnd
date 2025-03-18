import { PrismaClient } from '@prisma/client';
import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';
import { solveCaptchaImageWith2Captcha } from '../solvers/solveCaptcha2captcha';

interface AuthenticatedUser {
  employees: { company: { cnpj?: string } }[];
}

// Instância do Prisma
const prisma = new PrismaClient();

export class SefazSpDebitosScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpjOrUser: string | AuthenticatedUser,
  ): Promise<Buffer> {
    console.log(`🌎 Acessando SEFAZ-SP: ${this.config.url}`);

    // Obtém o CNPJ do usuário ou diretamente da string
    const document =
      typeof cnpjOrUser === 'string'
        ? cnpjOrUser
        : cnpjOrUser.employees?.[0]?.company?.cnpj;
    if (!document) throw new Error('⚠️ Nenhum CNPJ encontrado.');

    console.log(`[SEFAZ-SP] CNPJ extraído: ${document}`);

    // Acessa a página
    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 120000,
    });

    // Seleciona "CNPJ" no dropdown
    console.log('📝 Selecionando filtro "CNPJ"...');
    await page
      .locator(
        '#ctl00_conteudoPaginaPlaceHolder_filtroTabContainer_filtroEmitirCertidaoTabPanel_tipoFiltroDropDownList',
      )
      .selectOption('1');

    // Preenche o CNPJ
    console.log('📝 Preenchendo CNPJ...');
    await page
      .locator(
        '#ctl00_conteudoPaginaPlaceHolder_filtroTabContainer_filtroEmitirCertidaoTabPanel_valorFiltroTextBox',
      )
      .fill(document);
    console.log('✅ CNPJ preenchido com sucesso.');

    let captchaResolved = false;
    let attempts = 0;
    const maxAttempts = 5; // Máximo de 5 tentativas de resolução do CAPTCHA

    while (!captchaResolved && attempts < maxAttempts) {
      attempts++;

      // Captura a imagem do CAPTCHA
      const captchaImage = await page
        .locator(
          '#ctl00_conteudoPaginaPlaceHolder_filtroTabContainer_filtroEmitirCertidaoTabPanel_imagemDinamica',
        )
        .screenshot();
      console.log(
        `📸 CAPTCHA capturado (Tentativa ${attempts}), enviando para o 2Captcha...`,
      );

      try {
        // Resolve o CAPTCHA com 2Captcha
        const captchaText = await solveCaptchaImageWith2Captcha(captchaImage);
        console.log(`✅ CAPTCHA resolvido corretamente: ${captchaText}`);

        // Preenche o CAPTCHA resolvido
        await page
          .locator(
            '#ctl00_conteudoPaginaPlaceHolder_filtroTabContainer_filtroEmitirCertidaoTabPanel_imagemDinamicaTextBox',
          )
          .fill(captchaText);

        // Clica em "Consultar"
        console.log('📌 Clicando no botão "Consultar"...');
        await page.getByRole('button', { name: 'Consultar' }).click();

        // Aguarda resposta para validar se o CAPTCHA foi aceito
        await page.waitForTimeout(5000); // Espera um tempo para ver se houve erro

        const captchaError = await page
          .locator('.captcha-error') // Alterar caso a mensagem de erro tenha um seletor diferente
          .isVisible();

        if (captchaError) {
          console.warn(
            `⚠️ CAPTCHA incorreto na tentativa ${attempts}, tentando novamente...`,
          );
          continue; // Se o CAPTCHA foi recusado, tenta novamente
        }

        captchaResolved = true; // Se passou, marca como resolvido
      } catch (error) {
        console.error(
          `❌ Erro ao resolver CAPTCHA na tentativa ${attempts}:`,
          error,
        );
      }
    }

    if (!captchaResolved) {
      throw new Error(
        '❌ Não foi possível resolver o CAPTCHA após várias tentativas.',
      );
    }

    // Aguarda a resposta da página
    console.log('🔎 Aguardando resposta da consulta...');
    await page.waitForResponse(
      (resp) =>
        resp.url().includes('ConsultaPublica.aspx') && resp.status() === 200,
      { timeout: 60000 },
    );

    // **Captura a screenshot antes do download**
    console.log('📸 Capturando print da página final...');
    const screenshotBuffer = await page.screenshot({ fullPage: true });

    // Aguarda o botão de download do PDF
    console.log('📥 Aguardando botão "Salvar"...');
    const downloadButton = await page.waitForSelector('button#download', {
      timeout: 60000,
    });

    if (!downloadButton)
      throw new Error('❌ Botão de download não encontrado.');

    console.log('💾 Esperando 10 segundos antes de clicar...');
    await page.waitForTimeout(10000); // Espera de 10s antes de clicar

    console.log('💾 Clicando no botão "Salvar"...');

    // Captura a resposta do PDF
    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('.pdf') && resp.status() === 200,
      ),
      downloadButton.click(),
    ]);

    console.log('⬇️ Download detectado, salvando no banco de dados...');

    // Captura o conteúdo do PDF
    const pdfBuffer = await response.body();

    // Salva no banco de dados
    await this.savePdfAndScreenshotToDatabase(
      document,
      pdfBuffer,
      screenshotBuffer,
    );

    console.log('✅ PDF e screenshot salvos no banco de dados com sucesso!');
    return pdfBuffer;
  }

  /**
   * 💾 Salva o PDF e a screenshot no banco de dados
   */
  private async savePdfAndScreenshotToDatabase(
    document: string,
    pdfBuffer: Buffer,
    screenshotBuffer: Buffer,
  ) {
    console.log(`💾 Salvando PDF e screenshot no banco para CNPJ: ${document}`);

    await prisma.cndConsultation.create({
      data: {
        company_id: document,
        organ_id: 'sefaz-sp',
        status: 'COMPLETED',
        pdf: pdfBuffer,
        screenshot: screenshotBuffer, // Salva a screenshot no banco
      },
    });

    console.log(
      '✅ PDF e screenshot armazenados com sucesso no banco de dados!',
    );
  }
}

