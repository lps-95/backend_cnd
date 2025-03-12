import type { IScrapingRepository } from '@/domain/repositories/scraping.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

@Injectable()
export class ScrapingService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('SCRAPING_REPOSITORY')
    private readonly scrapingRepository: IScrapingRepository,
  ) {}

  async getCndByUser(userId: string, organ: string): Promise<string> {
    console.log(`🔍 Iniciando busca de CND para usuário ${userId}`);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employees: {
          include: {
            company: true,
          },
        },
      },
    });

    if (!user) {
      console.error(`❌ Usuário ${userId} não encontrado no banco.`);
      throw new ForbiddenException('Usuário não encontrado.');
    }

    console.log(`✅ Usuário autenticado: ${user.name}`);

    // ✅ Chama o repositório para executar o scraping
    return await this.scrapingRepository.fetchCnd(userId, organ);
  }

  async getConsultationHistory(companyId: string): Promise<any[]> {
    // Exemplo: busca todas as consultas para a empresa ordenadas por data
    return await this.prisma.cndConsultation.findMany({
      where: { company_id: companyId },
      orderBy: { requested_at: 'desc' },
    });
  }
}
