import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { Processor } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('cnd-consultation')
@Injectable()
export class CndConsultationProcessor {
  private readonly logger = new Logger(CndConsultationProcessor.name);

  constructor(
    private readonly cndConsultationService: CndConsultationService,
  ) {}

  // Remova o decorator @Process() e deixe apenas o método:
  async handleJob(job: Job<any>): Promise<void> {
    try {
      const { companyId, organId } = job.data;
      this.logger.log(
        `Processando consulta para company ${companyId} e organ ${organId}`,
      );
      // Chama o service para processar a consulta
      await this.cndConsultationService.enqueueConsultation(companyId, organId);
    } catch (error) {
      this.logger.error('Erro no processamento da consulta:', error);
      throw error;
    }
  }
}

