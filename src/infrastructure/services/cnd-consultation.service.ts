import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { InjectQueue } from '@nestjs/bullmq';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { Queue } from 'bullmq';

@Injectable()
export class CndConsultationService {
  private readonly logger = new Logger(CndConsultationService.name);

  constructor(
    @InjectQueue('cnd-consultation') private readonly consultationQueue: Queue,
    @Inject('CND_CONSULTATION_REPOSITORY')
    private readonly cndConsultationRepository: ICndConsultationRepository,
  ) {}

  /**
   * Enfileira uma nova consulta de CND e cria o registro correspondente no banco.
   */
  async enqueueConsultation(
    companyId: string,
    organId: string,
  ): Promise<CndConsultation> {
    try {
      // Define o status inicial como PENDING
      const status = 'PENDING';
      const resultUrl: string | null = null;
      const requestedAt = new Date();
      const completedAt: Date | null = null;
      const id = `cnd-${Math.random().toString(36).substring(2)}`;

      // Aqui o PDF ainda não foi gerado – ele será atualizado após o processamento
      const pdfBuffer = Buffer.from('');

      const consultation = new CndConsultation(
        id,
        companyId,
        organId,
        status,
        resultUrl,
        requestedAt,
        completedAt,
        pdfBuffer,
      );

      // Enfileira a tarefa para processamento assíncrono
      // (A implementação do processador da fila deve atualizar o registro com o PDF gerado)
      await this.consultationQueue.add('process-consultation', {
        consultationId: id,
        companyId,
        organId,
      });

      // Cria o registro no banco
      return await this.cndConsultationRepository.create(consultation);
    } catch (error) {
      this.logger.error('Erro ao enfileirar consulta de CND:', error);
      throw new Error('Erro ao enfileirar consulta de CND.');
    }
  }

  /**
   * Retorna o histórico de consultas de CND de forma paginada.
   */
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
      this.logger.error('Erro ao obter histórico de consultas:', error);
      throw new Error('Erro ao obter histórico de consultas.');
    }
  }

  /**
   * Gera um PDF com base nos dados da consulta.
   * Aqui você pode integrar uma lógica real de geração de PDF (por exemplo, com PDFKit).
   */
  async generatePdf(consultationId: string): Promise<Buffer> {
    try {
      const consultation =
        await this.cndConsultationRepository.findById(consultationId);
      if (!consultation) {
        throw new NotFoundException('Consulta não encontrada');
      }

      // Exemplo simples de geração de PDF (você pode aprimorar conforme os dados da consulta)
      const pdfContent = `Certidão Negativa de Débitos\n\nEmpresa: ${consultation.companyId}\nÓrgão: ${consultation.organId}\nStatus: ${consultation.status}\nData: ${consultation.requestedAt.toLocaleString()}`;
      // Aqui, você pode utilizar PDFKit para gerar um PDF real.
      // Para exemplo, estamos apenas convertendo a string para um Buffer.
      return Buffer.from(pdfContent);
    } catch (error) {
      this.logger.error('Erro ao gerar PDF para a consulta:', error);
      if (error instanceof NotFoundException) {
        throw error;
      } else {
        throw new Error('Erro ao gerar PDF para a consulta.');
      }
    }
  }
}
