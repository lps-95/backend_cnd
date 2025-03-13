import type { IScrapingRepository } from '@/domain/repositories/scraping.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

@Injectable()
export class ScrapingService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('SCRAPING_REPOSITORY')
    private readonly scrapingRepository: IScrapingRepository,
  ) {}

  /**
   * Obtém a Certidão Negativa de Débitos (CND) para um usuário específico.
   * @param userId ID do usuário solicitante.
   * @param organ Nome do órgão de consulta.
   * @param certificate Tipo de certidão desejada.
   * @returns Caminho da certidão gerada.
   */
  async getCndByUser(
    userId: string,
    organ: string,
    certificate: string,
  ): Promise<string> {
    console.log(
      `🔍 Iniciando busca de CND para usuário ${userId} no órgão ${organ} com a certidão "${certificate}"`,
    );

    // Busca o usuário com os dados dos empregados e empresa vinculada
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employees: {
          include: { company: true },
        },
      },
    });

    if (!user) {
      console.error(`❌ Usuário ${userId} não encontrado no banco.`);
      throw new NotFoundException('Usuário não encontrado.');
    }

    console.log(`✅ Usuário autenticado: ${user.name}`);

    // Verifica se o usuário possui ao menos um employee com empresa vinculada
    const employee = user.employees[0];
    if (!employee || !employee.company) {
      console.error(
        `❌ Usuário ${userId} não está vinculado a nenhuma empresa.`,
      );
      throw new ForbiddenException('Usuário não possui empresa vinculada.');
    }

    console.log(
      `🏢 Empresa vinculada: ${employee.company.name} (CNPJ: ${employee.company.cnpj})`,
    );

    // Executa o scraping, passando o certificate como parâmetro
    try {
      const certificatePath = await this.scrapingRepository.fetchCnd(
        userId,
        organ,
        certificate,
      );
      console.log(`📄 Certidão gerada com sucesso: ${certificatePath}`);
      return certificatePath;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`❌ Erro ao obter a CND: ${error.message}`);
      } else {
        console.error('❌ Erro desconhecido ao processar a CND.', error);
      }
      throw new ForbiddenException('Erro ao processar a consulta da CND.');
    }
  }

  /**
   * Obtém o histórico de consultas de Certidões Negativas de Débitos (CND) para uma empresa.
   * @param companyId ID da empresa.
   * @returns Lista de consultas ordenadas por data.
   */
  async getConsultationHistory(companyId: string): Promise<any[]> {
    console.log(`📊 Buscando histórico de consultas para empresa ${companyId}`);

    const consultations = await this.prisma.cndConsultation.findMany({
      where: { company_id: companyId },
      orderBy: { requested_at: 'desc' },
    });

    console.log(`📄 Histórico encontrado: ${consultations.length} registros`);

    return consultations;
  }
}
