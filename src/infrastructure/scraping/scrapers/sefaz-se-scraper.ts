import { PrismaClient } from '@prisma/client';
import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

interface AuthenticatedUser {
  employees: { company: { cnpj?: string } }[];
}

// Instância do Prisma para interagir com o banco
const prisma = new PrismaClient();

export class SefazSeScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  async execute(
    page: Page,
    cnpjOrUser: string | AuthenticatedUser,
  ): Promise<Buffer> {
    console.log(`🌎 Acessando SEFAZ-SE: ${this.config.url}`);

    // Extrai o CNPJ
    const document =
      typeof cnpjOrUser === 'string'
        ? cnpjOrUser
        : cnpjOrUser.employees?.[0]?.company?.cnpj;

    if (!document) throw new Error('⚠️ Nenhum CPF/CNPJ encontrado.');

    console.log(`[SEFAZ-SE] Documento extraído: ${document}`);

    // Acessa a página
    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 120000,
    });

    // Aguarda o carregamento do iframe
    console.log('🔎 Aguardando carregamento do iframe...');
    const frameElement = await page.waitForSelector(
      'iframe[name="MSOPageViewerWebPart_WebPartWPQ1"]',
    );
    const iframe = await frameElement.contentFrame();

    if (!iframe) throw new Error('❌ Não foi possível acessar o iframe.');

    // Seleciona "CNPJ"
    console.log('📝 Selecionando CNPJ...');
    await iframe.getByRole('radio', { name: 'CNPJ' }).click();

    // Preenche o CNPJ
    console.log('📝 Preenchendo CNPJ...');
    await iframe.getByRole('textbox').fill(document);
    console.log('✅ CNPJ preenchido com sucesso.');

    // Clica em "Confirmar"
    console.log('📌 Clicando no botão "Confirmar"...');
    await iframe.getByRole('button', { name: 'Confirmar' }).click();

    // Aguarda o botão "Salvar" aparecer
    console.log('📥 Aguardando botão "Salvar"...');
    const downloadButton = await iframe.waitForSelector('button#download', {
      timeout: 60000,
    });

    if (!downloadButton)
      throw new Error('❌ Botão de download não encontrado.');

    console.log('💾 Esperando 10 segundos antes de clicar...');
    await page.waitForTimeout(10000); // Espera de 10s antes de clicar

    console.log('💾 Clicando no botão "Salvar"...');

    // Captura a resposta da requisição do PDF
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
    await this.savePdfToDatabase(document, pdfBuffer);

    console.log('✅ PDF salvo no banco de dados com sucesso!');

    return pdfBuffer;
  }

  private async savePdfToDatabase(document: string, pdfBuffer: Buffer) {
    console.log(`💾 Salvando PDF no banco para CNPJ: ${document}`);

    // Salva no PostgreSQL usando Prisma
    await prisma.cndConsultation.create({
      data: {
        company_id: document, // Supondo que o CNPJ seja a identificação da empresa
        organ_id: 'sefaz-se',
        status: 'COMPLETED',
        pdf: pdfBuffer, // Armazena diretamente o buffer do PDF
      },
    });

    console.log('✅ PDF armazenado com sucesso no banco de dados!');
  }
}

