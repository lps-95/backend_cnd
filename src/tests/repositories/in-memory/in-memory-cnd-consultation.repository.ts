import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { Injectable } from '@nestjs/common';

type InMemoryCndConsultation = {
  id: string;
  company_id: string;
  organ_id: string | null;
  status: string;
  requested_at: Date;
  result_url: string | null;
  completed_at: Date | null;
};

@Injectable()
export class InMemoryCndConsultationRepository
  implements ICndConsultationRepository
{
  private consultations: InMemoryCndConsultation[] = [];

  async create(data: {
    companyId: string;
    organId: string;
    status: string;
  }): Promise<CndConsultationEntity> {
    await Promise.resolve(); // Dummy await para satisfazer ESLint
    const raw: InMemoryCndConsultation = {
      id: this.generateId(),
      company_id: data.companyId,
      organ_id: data.organId,
      status: data.status,
      requested_at: new Date(),
      result_url: null,
      completed_at: null,
    };
    this.consultations.push(raw);
    return this.mapToEntity(raw);
  }

  async findMany(options: {
    skip: number;
    take: number;
    orderBy: { requested_at: 'desc' };
  }): Promise<CndConsultationEntity[]> {
    await Promise.resolve();
    const sorted = [...this.consultations].sort(
      (a, b) => b.requested_at.getTime() - a.requested_at.getTime(),
    );
    const sliced = sorted.slice(options.skip, options.skip + options.take);
    return sliced.map((raw) => this.mapToEntity(raw));
  }

  async findPendingByCompanyAndOrgan(
    companyId: string,
    organId: string,
  ): Promise<CndConsultationEntity | null> {
    await Promise.resolve();
    const found = this.consultations.find(
      (raw) =>
        raw.company_id === companyId &&
        raw.organ_id === organId &&
        raw.status === 'PENDING',
    );
    if (!found) return null;
    return this.mapToEntity(found);
  }

  async update(
    consultationId: string,
    data: { status: string; result_url?: string; completed_at?: Date },
  ): Promise<CndConsultationEntity> {
    await Promise.resolve();
    const index = this.consultations.findIndex((c) => c.id === consultationId);
    if (index === -1) throw new Error('Consulta não encontrada');
    const existing = this.consultations[index];
    const updated: InMemoryCndConsultation = {
      ...existing,
      status: data.status,
      result_url: data.result_url ?? existing.result_url,
      completed_at: data.completed_at ?? existing.completed_at,
    };
    this.consultations[index] = updated;
    return this.mapToEntity(updated);
  }

  async findById(
    consultationId: string,
  ): Promise<CndConsultationEntity | null> {
    await Promise.resolve();
    const found = this.consultations.find((c) => c.id === consultationId);
    if (!found) return null;
    return this.mapToEntity(found);
  }

  private mapToEntity(raw: InMemoryCndConsultation): CndConsultationEntity {
    return CndConsultationEntity.create({
      id: raw.id,
      companyId: raw.company_id,
      // Se for possível que organ_id seja null e sua entidade aceite null, remova o "!".
      organId: raw.organ_id!,
      status: raw.status,
      requestedAt: raw.requested_at,
      resultUrl: raw.result_url ?? undefined,
      completedAt: raw.completed_at ?? undefined,
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
