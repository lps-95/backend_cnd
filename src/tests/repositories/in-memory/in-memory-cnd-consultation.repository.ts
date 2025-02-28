// src/tests/repositories/in-memory/in-memory-cnd-consultation.repository.ts
import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';

export class InMemoryCndConsultationRepository
  implements ICndConsultationRepository
{
  private consultations: CndConsultation[] = [];

  async create(consultation: CndConsultation): Promise<CndConsultation> {
    // Método assíncrono deve retornar com "await" mesmo que o comportamento não seja assíncrono
    this.consultations.push(consultation);
    return await Promise.resolve(consultation); // Adicionando "await"
  }

  async findByCompanyId(companyId: string): Promise<CndConsultation[]> {
    // Método assíncrono deve retornar com "await" mesmo que o comportamento não seja assíncrono
    const result = this.consultations.filter((c) => c.companyId === companyId);
    return await Promise.resolve(result); // Adicionando "await"
  }

  async findMany({
    skip,
    take,
    orderBy,
  }: {
    skip: number;
    take: number;
    orderBy: { requestedAt: string };
  }): Promise<CndConsultation[]> {
    // Método assíncrono deve retornar com "await" mesmo que o comportamento não seja assíncrono
    const sortedConsultations = this.consultations.sort((a, b) =>
      orderBy.requestedAt === 'desc'
        ? b.requestedAt.getTime() - a.requestedAt.getTime()
        : a.requestedAt.getTime() - b.requestedAt.getTime(),
    );
    return await Promise.resolve(sortedConsultations.slice(skip, skip + take)); // Adicionando "await"
  }

  async findById(id: string): Promise<CndConsultation | null> {
    // Método assíncrono deve retornar com "await" mesmo que o comportamento não seja assíncrono
    const consultation = this.consultations.find((c) => c.id === id);
    return await Promise.resolve(consultation || null); // Adicionando "await"
  }
}
