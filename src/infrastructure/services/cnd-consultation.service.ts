import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class CndConsultationService {
  constructor(
    @Inject('CND_CONSULTATION_REPOSITORY')
    private readonly cndConsultationRepository: ICndConsultationRepository,
  ) {}

  async enqueueConsultation(
    companyId: string,
    organId: string,
  ): Promise<CndConsultation> {
    try {
      const status = 'PENDING';
      const resultUrl = 'http://example.com/result'; // URL fictícia
      const requestedAt = new Date();
      const completedAt = null;

      const id = `cnd-${Math.random().toString(36).substring(2)}`;

      const pdfBuffer = await this.generatePdf(status); // Gere o PDF antes de passar para a consulta

      const consultation = new CndConsultation(
        id,
        companyId,
        organId,
        status,
        resultUrl,
        requestedAt,
        completedAt,
        pdfBuffer, // Agora passando o pdfBuffer correto
      );

      return await this.cndConsultationRepository.create(consultation);
    } catch (error) {
      console.error('Erro ao enfileirar consulta de CND:', error);
      throw new Error('Erro ao enfileirar consulta de CND.');
    }
  }

  async getConsultationHistory(page: number): Promise<CndConsultation[]> {
    try {
      const pageSize = 20;
      const consultations = await this.cndConsultationRepository.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { requestedAt: 'desc' },
      });
      return consultations;
    } catch (error) {
      console.error('Erro ao obter histórico de consultas:', error);
      throw new Error('Erro ao obter histórico de consultas.');
    }
  }

  async generatePdf(consultationId: string): Promise<Buffer> {
    try {
      const consultation =
        await this.cndConsultationRepository.findById(consultationId);
      if (!consultation) throw new NotFoundException('Consulta não encontrada');

      return Buffer.from('PDF gerado com sucesso');
    } catch (error) {
      console.error('Erro ao gerar PDF para a consulta:', error);
      if (error instanceof NotFoundException) {
        throw error;
      } else {
        throw new Error('Erro ao gerar PDF para a consulta.');
      }
    }
  }
}
