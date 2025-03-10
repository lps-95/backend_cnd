import type { CndJobData } from '@/domain/interfaces/cnd-job-data.interface';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import { Job, Worker } from 'bullmq';
import * as cheerio from 'cheerio';

// Enum para os status da consulta
enum ConsultationStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

@Injectable()
export class CndWorker {
  private readonly logger = new Logger(CndWorker.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Atualiza o status da consulta no banco de dados.
   */
  async updateConsultationStatus(
    consultationId: string,
    status: ConsultationStatus, // Aqui usamos o enum diretamente
    resultUrl?: string,
  ): Promise<void> {
    await this.prisma.cndConsultation.update({
      where: { id: consultationId },
      data: {
        status, // Usando o enum diretamente
        result_url: resultUrl,
        completed_at: new Date(),
      },
    });
  }

  /**
   * Faz uma requisição à API e retorna o resultado como string.
   */
  async fetchApiResult(url: string): Promise<string | null> {
    const response: AxiosResponse = await axios.get(url);
    return typeof response.data === 'string'
      ? response.data
      : JSON.stringify(response.data);
  }

  /**
   * Faz scraping na página e extrai o texto do elemento com id "data".
   */
  async fetchScrapingResult(url: string): Promise<string | null> {
    const response: AxiosResponse = await axios.get(url);
    const $ = cheerio.load(response.data as string);
    const text = $('#data').text().trim();
    return text || null;
  }

  /**
   * Processa um job da fila "cndQueue" com base nos dados do job.
   */
  async processJob(job: Job<CndJobData>): Promise<void> {
    const { consultationId, organId } = job.data;

    try {
      const organData = await this.fetchOrgan(organId, consultationId);
      if (!organData) return; // O Status foi tratado no método fetchOrgan

      const result = await this.getIntegrationResult(organData);
      await this.updateConsultationStatus(
        consultationId,
        result ? ConsultationStatus.COMPLETED : ConsultationStatus.FAILED,
        result ?? undefined,
      );
    } catch (error) {
      this.logger.error('Unexpected error during job processing:', error);
      await this.updateConsultationStatus(
        consultationId,
        ConsultationStatus.FAILED,
      );
    }
  }

  /**
   * Busca o órgão pelo ID no banco de dados e retorna os dados esperados,
   * ou atualiza o status caso haja falha na busca.
   */
  private async fetchOrgan(
    organId: string,
    consultationId: string,
  ): Promise<{ integrationType: 'API' | 'SCRAPING'; url: string } | null> {
    try {
      const organ = await this.prisma.organ.findFirst({
        where: { id: organId },
      });
      if (!organ) {
        await this.handleFailure(consultationId, 'Organ not found');
        return null;
      }
      return organ as { integrationType: 'API' | 'SCRAPING'; url: string };
    } catch (error) {
      this.logger.error('Error fetching organ:', error);
      await this.handleFailure(consultationId, 'Error fetching organ');
      return null;
    }
  }

  /**
   * Retorna o resultado da integração com base no tipo.
   */
  private async getIntegrationResult(organData: {
    integrationType: 'API' | 'SCRAPING';
    url: string;
  }): Promise<string | null> {
    try {
      if (organData.integrationType === 'API') {
        return await this.fetchApiResult(organData.url);
      } else if (organData.integrationType === 'SCRAPING') {
        return await this.fetchScrapingResult(organData.url);
      } else {
        throw new Error('Invalid integration type');
      }
    } catch (error) {
      this.logger.error('Error fetching integration result:', error);
      throw error;
    }
  }

  /**
   * Lida com falhas e atualiza o status de consulta.
   */
  private async handleFailure(
    consultationId: string,
    message: string,
  ): Promise<void> {
    this.logger.error(message);
    await this.updateConsultationStatus(
      consultationId,
      ConsultationStatus.FAILED,
    );
  }

  /**
   * Cria e retorna um Worker que processa jobs da fila "cndQueue".
   */
  createWorker(): Worker<CndJobData> {
    const worker = new Worker<CndJobData>('cndQueue', async (job) => {
      try {
        await this.processJob(job);
      } catch (error: unknown) {
        this.logger.error('Error processing job:', error);
        if (job.data?.consultationId) {
          await this.updateConsultationStatus(
            job.data.consultationId,
            ConsultationStatus.FAILED,
          );
        }
        // Se error for do tipo Error, rethrow; caso contrário, converta para Error.
        if (error instanceof Error) {
          throw error;
        }
        throw new Error(String(error));
      }
    });

    worker.on('completed', (job) => {
      this.logger.log(`Job ${job.id} completed!`);
    });

    worker.on('failed', (job, err) => {
      this.logger.error(`Job ${job?.id ?? 'unknown'} failed: ${err.message}`);
    });

    return worker;
  }
}
