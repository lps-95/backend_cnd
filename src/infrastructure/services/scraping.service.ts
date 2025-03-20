import type { IScrapingRepository } from '@/domain/repositories/scraping.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsultationStatus } from '@prisma/client';
import { chromium } from 'playwright';

@Injectable()
export class ScrapingService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('SCRAPING_REPOSITORY')
    private readonly scrapingRepository: IScrapingRepository,
  ) {}

  /**
   * Obtém a Certidão Negativa de Débitos (CND) para um usuário específico.
   * @returns Caminho da certidão gerada e screenshot salva no banco.
   */
  async getCndByUser(
    userId: string,
    organ: string,
    certificate: string,
    cnpj: string, // Recebendo o CNPJ já extraído
  ): Promise<{ certificateUrl: string }> {
    console.log(
      `🔍 Iniciando scraping para usuário ${userId} no órgão ${organ}`,
    );
    console.log('📩 CNPJ recebido no ScrapingService:', cnpj);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employees: {
          include: { company: true },
        },
      },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado.');
    const employee = user.employees[0];
    if (!employee?.company)
      throw new ForbiddenException('Usuário sem empresa vinculada.');

    const company = employee.company;
    console.log(`🏢 Empresa: ${company.name} (CNPJ: ${company.cnpj})`);

    // Busca o órgão no banco
    const organData = await this.prisma.organ.findUnique({
      where: { name: organ },
    });

    if (!organData) {
      throw new NotFoundException(`Órgão "${organ}" não encontrado.`);
    }

    // Cria um registro de consulta antes do scraping
    const consultation = await this.prisma.cndConsultation.upsert({
      where: {
        company_id_organ_id: {
          company_id: company.id, // 🟢 Ajuste aqui
          organ_id: organData.id, // 🟢 Ajuste aqui
        },
      },
      update: {
        updated_at: new Date(), // 🟢 Renomeado conforme padrão do banco
        status: 'PENDING',
      },
      create: {
        company_id: company.id, // 🟢 Ajuste aqui
        organ_id: organData.id, // 🟢 Ajuste aqui
        status: 'PENDING',
      },
    });

    try {
      // Faz o scraping e obtém a URL da certidão
      const certificateUrl = await this.scrapingRepository.fetchCnd(
        userId,
        organ,
        certificate,
        cnpj, // Enviando apenas o CNPJ limpo
      );

      // Captura a screenshot da certidão
      const screenshotBuffer = await this.captureScreenshot(certificateUrl);

      // Atualiza a consulta no banco
      await this.prisma.cndConsultation.update({
        where: { id: consultation.id },
        data: {
          status: ConsultationStatus.COMPLETED,
          result_url: certificateUrl,
          completed_at: new Date(),
          screenshot: screenshotBuffer,
        },
      });

      console.log(`✅ Certidão salva com sucesso: ${certificateUrl}`);

      return { certificateUrl };
    } catch (error) {
      console.error('❌ Erro ao obter a CND:', error);
      await this.prisma.cndConsultation.update({
        where: { id: consultation.id },
        data: { status: ConsultationStatus.FAILED },
      });
      throw new ForbiddenException(
        `Erro ao processar a consulta da CND: ${error instanceof Error ? error.message : JSON.stringify(error)}`,
      );
    }
  }

  /**
   * Captura um print da certidão emitida e retorna como Buffer (Bytes).
   * @param url URL da certidão.
   * @returns Buffer da imagem capturada.
   */
  private async captureScreenshot(url: string): Promise<Uint8Array> {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });

    const screenshotBuffer = await page.screenshot({ fullPage: true });

    await browser.close();

    console.log(`📸 Screenshot capturada com sucesso.`);
    return new Uint8Array(screenshotBuffer); // 🟢 Converte Buffer → Uint8Array para armazenar no banco
  }

  /**
   * Obtém a screenshot armazenada no banco para uma consulta específica.
   * @returns Buffer da imagem ou erro se não encontrada.
   */
  async getScreenshotByConsultationId(consultationId: string): Promise<Buffer> {
    const consultation = await this.prisma.cndConsultation.findUnique({
      where: { id: consultationId },
    });

    if (!consultation || !consultation.screenshot) {
      throw new NotFoundException('Screenshot não encontrada.');
    }

    return Buffer.from(consultation.screenshot); // 🟢 Converte Uint8Array → Buffer antes de retornar
  }

  /**
   * Obtém o histórico de consultas de Certidões Negativas de Débitos (CND) para um usuário.
   * @param userId ID do usuário solicitante.
   * @returns Lista de consultas ordenadas por data.
   */
  async getConsultationHistory(userId: string): Promise<any[]> {
    console.log(`📊 Buscando histórico de consultas para o usuário ${userId}`);

    // Buscar todas as consultas feitas por empresas que o usuário tem vínculo
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employees: {
          include: { company: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    // Obtendo IDs das empresas vinculadas ao usuário
    const companyIds = user.employees.map((emp) => emp.company.id);

    if (companyIds.length === 0) {
      console.warn(`⚠️ Usuário ${userId} não tem empresa vinculada.`);
      return [];
    }

    // Buscar todas as consultas feitas por essas empresas
    const consultations = await this.prisma.cndConsultation.findMany({
      where: { company_id: { in: companyIds } },
      include: { organ: true },
      orderBy: { requested_at: 'desc' },
    });

    console.log(`📄 Histórico encontrado: ${consultations.length} registros`);
    return consultations;
  }
}
