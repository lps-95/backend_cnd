// src/domain/repositories/cnd-consultation.repository.ts
import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';

export interface ICndConsultationRepository {
  create(data: CndConsultation): Promise<CndConsultation>;
  findByCompanyId(companyId: string): Promise<CndConsultation[]>;
  findById(id: string): Promise<CndConsultation | null>;

  findMany(params: {
    skip: number;
    take: number;
    orderBy: { requestedAt: string };
  }): Promise<CndConsultation[]>;
}
