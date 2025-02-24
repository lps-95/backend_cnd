// src/infrastructure/services/cnd-consultation.service.ts
import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class CndConsultationService {
  constructor(
    private readonly cndConsultationRepository: ICndConsultationRepository,
  ) {}

  async enqueueConsultation(
    companyId: string,
    organId: string,
  ): Promise<CndConsultationEntity> {
    return this.cndConsultationRepository.create({
      companyId,
      organId,
      status: 'PENDING',
    });
  }

  async getConsultationHistory(page: number): Promise<CndConsultationEntity[]> {
    const pageSize = 20;
    return this.cndConsultationRepository.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { requested_at: 'desc' },
    });
  }

  async generatePdf(consultationId: string): Promise<Buffer> {
    const consultation =
      await this.cndConsultationRepository.findById(consultationId);
    if (!consultation) throw new NotFoundException('Consulta não encontrada');
    return Buffer.from('PDF gerado com sucesso');
  }
}
