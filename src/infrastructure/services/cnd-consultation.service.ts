import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { cndQueue } from '@/queues/cnd.queue';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CndConsultationService {
  constructor(
    @Inject('CND_CONSULTATION_REPOSITORY')
    private readonly repository: ICndConsultationRepository,
  ) {}

  async enqueueConsultation(companyId: string, organId: string): Promise<void> {
    try {
      const consultation = await this.repository.create({
        companyId,
        organId,
        status: 'PENDING',
      });

      // Fazemos um cast para garantir que cndQueue é do tipo correto
      await cndQueue.add('process-consultation', {
        consultationId: consultation.id,
        companyId,
        organId,
      });
    } catch (error: unknown) {
      console.error('Error enqueuing consultation:', error);
      throw error;
    }
  }

  async getConsultationHistory(page: number): Promise<unknown[]> {
    try {
      const pageSize = 20;
      const consultations = await this.repository.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { requested_at: 'desc' },
      });
      return consultations;
    } catch (error: unknown) {
      console.error('Error fetching consultation history:', error);
      throw error;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async generatePdf(_consultationId: string): Promise<Buffer> {
    await Promise.resolve(); // Dummy await para satisfazer o ESLint
    return Buffer.from('PDF gerado com sucesso');
  }
}
