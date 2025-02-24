import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';

export interface ICndConsultationRepository {
  create(data: {
    companyId: string;
    organId: string;
    status: string;
  }): Promise<CndConsultationEntity>;

  findMany(options: {
    skip: number;
    take: number;
    orderBy: { requested_at: 'desc' };
  }): Promise<CndConsultationEntity[]>;

  findPendingByCompanyAndOrgan(
    companyId: string,
    organId: string,
  ): Promise<CndConsultationEntity | null>;

  update(
    consultationId: string,
    data: {
      status: string;
      result_url?: string;
      completed_at?: Date;
    },
  ): Promise<CndConsultationEntity>;

  // Adicione o método findById:
  findById(consultationId: string): Promise<CndConsultationEntity | null>;
}
