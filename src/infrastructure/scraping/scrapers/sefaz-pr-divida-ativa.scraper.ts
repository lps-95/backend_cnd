import { env } from '@/config/env';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { Page } from 'playwright';
import type { ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

const prisma = new PrismaClient();

export class SefazPrDividaAtivaScraper implements IScraper {
  constructor(private readonly config: ScraperConfig) {}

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

  async execute(page: Page, token: string): Promise<string> {
    console.log(`🔑 Token recebido no Scraper: ${token}`);

    // 🔍 Extrair o CNPJ do token JWT
    const cnpj = this.getCnpjFromToken(token);
    if (!cnpj) {
      throw new Error('❌ CNPJ não encontrado no token JWT.');
    }

    const cnpjLimpo = cnpj.replace(/\D/g, '');
    console.log(`📋 CNPJ extraído do token: ${cnpjLimpo}`);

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
      where: { name: 'SEFAZ-PR - Dívida Ativa' }, // Ajuste conforme necessário
    });

    if (!organ) {
      console.error('❌ Órgão não encontrado no banco.');
      throw new Error('Órgão não cadastrado.');
    }

    console.log(`🏢 Empresa: ${company.name} (ID: ${company.id})`);
    console.log(`🏛️ Órgão: ${organ.name} (ID: ${organ.id})`);

    // 🔗 Acessa o site da SEFAZ-PR
    console.log(`🌎 Acessando o site: ${this.config.url}`);
    await page.goto(this.config.url, {
      waitUntil: 'networkidle',
      timeout: 60000,
    });
    console.log('[SEFAZ-PR - Dívida Ativa] Página carregada.');

    // 📋 Digita o CNPJ
    await page.getByRole('textbox', { name: 'CNPJ' }).click();
    for (const char of cnpjLimpo) {
      await page.type('input[name="CNPJ"]', char);
      await page.waitForTimeout(50);
    }
    console.log('✅ CNPJ preenchido.');

    // 🔍 Clica no botão "ENVIAR"
    await page.getByRole('button', { name: 'ENVIAR' }).click();
    console.log('🔍 Botão "ENVIAR" clicado.');

    // ⚠️ Aguarda os resultados carregarem
    try {
      await page.waitForSelector('.resultadoTabela', { timeout: 60000 });
      console.log('[SEFAZ-PR - Dívida Ativa] Resultados encontrados.');
    } catch {
      console.log('❌ Nenhum resultado encontrado.');
      return 'Nenhum resultado encontrado.';
    }

    // 📸 Captura o screenshot da página final
    const screenshotBuffer = await page.screenshot({ fullPage: true });
    console.log('📸 Screenshot capturado com sucesso.');

    // ✅ Salva no banco de dados
    const consulta = await prisma.cndConsultation.create({
      data: {
        company_id: company.id, // Obtido dinamicamente
        organ_id: organ.id, // Obtido dinamicamente
        status: 'COMPLETED',
        completed_at: new Date(),
        screenshot: screenshotBuffer,
      },
    });

    console.log(`✅ Certidão salva no banco com ID: ${consulta.id}`);

    return 'Consulta finalizada com sucesso.';
  }
}

