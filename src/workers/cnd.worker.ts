import type { CndJobData } from '@/application/dtos/cnd-job-data.interface';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import { Job, Worker } from 'bullmq';
import * as cheerio from 'cheerio';

@Injectable()
export class CndWorker {
  private readonly logger = new Logger(CndWorker.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Atualiza o status da consulta no banco de dados.
   */
  async updateConsultationStatus(
    consultationId: string,
    status: string,
    resultUrl?: string,
  ): Promise<void> {
    await this.prisma.cndConsultation.update({
      where: { id: consultationId },
      data: {
        status,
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
    let organ;
    try {
      organ = await this.prisma.organ.findFirst({ where: { id: organId } });
    } catch (error) {
      this.logger.error('Error fetching organ:', error);
      await this.updateConsultationStatus(consultationId, 'FAILED');
      return;
    }

    if (!organ) {
      await this.updateConsultationStatus(consultationId, 'FAILED');
      return;
    }

    // Converte para o tipo esperado
    const typedOrgan = organ as {
      integrationType: 'API' | 'SCRAPING';
      url: string;
    };

    let result: string | null = null;
    try {
      if (typedOrgan.integrationType === 'API') {
        result = await this.fetchApiResult(typedOrgan.url);
      } else if (typedOrgan.integrationType === 'SCRAPING') {
        result = await this.fetchScrapingResult(typedOrgan.url);
      } else {
        // Essa ramificação é tecnicamente inatingível se o tipo estiver corretamente definido,
        // mas é mantida por segurança.
        throw new Error('Invalid integration type');
      }
    } catch (error) {
      this.logger.error('Error fetching result:', error);
      await this.updateConsultationStatus(consultationId, 'FAILED');
      return;
    }

    await this.updateConsultationStatus(
      consultationId,
      result ? 'COMPLETED' : 'FAILED',
      result ?? undefined,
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
            'FAILED',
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
