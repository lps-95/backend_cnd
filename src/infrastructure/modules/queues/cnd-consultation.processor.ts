
import { CndProcessingException } from '@/config/cnd-processing.exception';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('cnd-consultation')
@Injectable()
export class CndConsultationProcessor extends WorkerHost {
  private readonly logger = new Logger(CndConsultationProcessor.name);

  constructor(
    @Inject(forwardRef(() => CndConsultationService))
    private readonly cndConsultationService: CndConsultationService,
  ) {
    super();
  }

  async process(job: Job<{ companyId: string; organId: string }>) {
    try {
      const { companyId, organId } = job.data;
      this.logger.log(
        `📌 Processando consulta para companyId: ${companyId}, organId: ${organId}`,
      );

      // Processa a consulta chamando o serviço
      await this.cndConsultationService.processCndConsultation(
        companyId,
        organId,
      );

      this.logger.log('✅ Consulta processada com sucesso!');
    } catch (error: any) {
      this.logger.error(
        `❌ Erro no processamento da consulta: ${error.message}`,
      );

      // Dispara uma exceção personalizada
      throw new CndProcessingException(
        `Erro ao processar a consulta para ${job.data.companyId}`,
        error,
      );
    }
  }
}
