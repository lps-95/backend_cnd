import { env } from '@/config/env';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const prisma = new PrismaClient();

export class SefazPeRegularidadeScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

  private extractTipoDocumento(document: string): string {
    const digits = document.replace(/\D/g, '');
    return digits.length === 14 ? '2' : digits.length === 11 ? '3' : '1';
  }

  private getCnpjFromToken(token: string): string | null {
    try {
      console.log('🔍 Tentando decodificar JWT:', token);

      const decoded = jwt.decode(token);
      if (!decoded || typeof decoded !== 'object') {
        console.error('❌ Erro: JWT malformado ou inválido.');
        return null;
      }

      console.log('📜 Token Decodificado:', decoded);

      const verified = jwt.verify(
        token,
        env.JWT_SECRET || 'fallback_secret',
      ) as { employees: { company: { cnpj: string } }[] };

      console.log('✅ Token verificado com sucesso:', verified);

      return verified?.employees?.[0]?.company?.cnpj || null;
    } catch (error) {
      console.error('❌ Erro ao decodificar/verificar o token JWT:', error);
      return null;
    }
  }

  async execute(page: Page, cnpj: string): Promise<string> {
    console.log(`🔍 CNPJ recebido pelo Scraper: ${cnpj}`);

    const cnpjLimpo = cnpj.replace(/\D/g, '');
    console.log(`📋 CNPJ formatado: ${cnpjLimpo}`);

    // 🔍 Buscar a empresa no banco pelo CNPJ
    const company = await prisma.company.findUnique({
      where: { cnpj: cnpjLimpo },
    });

    if (!company) {
      console.error('❌ Empresa não encontrada no banco.');
      throw new Error('Empresa não cadastrada.');
    }

    // 🔍 Buscar o órgão correspondente no banco
    const organ = await prisma.organ.findUnique({
      where: { name: 'SEFAZ-PE - REGULARIDADES' }, // Ajuste conforme necessário
    });

    if (!organ) {
      console.error('❌ Órgão não encontrado no banco.');
      throw new Error('Órgão não cadastrado.');
    }

    console.log(`🏢 Empresa: ${company.name} (ID: ${company.id})`);
    console.log(`🏛️ Órgão: ${organ.name} (ID: ${organ.id})`);

    // Acessa o site da SEFAZ-PE
    await page.goto(
      'https://efisco.sefaz.pe.gov.br/sfi_trb_gcc/PREmitirCertidaoRegularidadeFiscal',
    );
    console.log('🌎 Site carregado.');

    // Lida com diálogos caso apareçam
    page.once('dialog', async (dialog) => {
      console.log(`📢 Diálogo detectado: ${dialog.message()}`);
      await dialog.dismiss();
    });

    // Seleciona "CNPJ" no dropdown
    await page.selectOption(
      '#tpDocumentoIdentificacaoCertidaoRegularidade',
      '2',
    );
    console.log('📌 Selecionado tipo de documento: CNPJ');

    // Preenche o campo de CNPJ caractere por caractere
    await page.waitForSelector(
      '#NuDocumentoIdentificacaoCertidaoRegularidade',
      { timeout: 10000 },
    );
    await page.click('#NuDocumentoIdentificacaoCertidaoRegularidade');

    for (const char of cnpjLimpo) {
      await page.type('#NuDocumentoIdentificacaoCertidaoRegularidade', char);
      await page.waitForTimeout(50); // Pequeno delay para simular digitação humana
    }

    console.log('✅ CNPJ preenchido.');

    // Clica no botão "Localizar"
    await page.getByRole('button', { name: 'Localizar (l)' }).click();
    console.log('🔍 Botão "Localizar" clicado.');

    // Aguarda a tabela com os resultados
    try {
      await page.waitForSelector('table tbody tr', { timeout: 30000 });
    } catch {
      console.log('❌ Nenhuma certidão encontrada.');
      return 'Nenhuma certidão encontrada.';
    }

    // Clica no botão "Emitir"
    await page.getByRole('button', { name: 'Emitir (e)' }).click();
    console.log('📜 Botão "Emitir" clicado.');

    // Aguarda a nova aba ser aberta e captura a referência
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Visualizar / imprimir' }).click();

    const page1 = await page1Promise;
    await page1.waitForLoadState('load');
    console.log(`🌎 Nova aba carregada: ${page1.url()}`);

    // 🟢 Captura o screenshot da certidão
    const screenshotBuffer = await page1.screenshot({ fullPage: true });
    console.log('📸 Screenshot capturado com sucesso.');

    // 🟢 Salva no banco de dados
    const consulta = await prisma.cndConsultation.create({
      data: {
        company_id: company.id, // Substituir pelo ID correto da empresa
        organ_id: organ.id, // Substituir pelo ID correto do órgão
        status: 'COMPLETED', // Ou o status que desejar
        result_url: page1.url(),
        completed_at: new Date(),
        screenshot: screenshotBuffer, // 🟢 Salvando a imagem no banco (BLOB)
      },
    });

    console.log(`✅ Certidão salva no banco com ID: ${consulta.id}`);

    return page1.url();
  }
}

