/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { PrismaService } from '@/infrastructure/database/prisma.service';
import axios, { AxiosResponse } from 'axios';
import { Job, Worker } from 'bullmq';
import * as cheerio from 'cheerio';

const prisma = new PrismaService();

interface CndJobData {
  consultationId: string;
  companyId: string;
  organId: string;
}

async function updateConsultationStatus(
  consultationId: string,
  status: string,
  resultUrl?: string,
): Promise<void> {
  await prisma.cndConsultation.update({
    where: { id: consultationId },
    data: {
      status,
      result_url: resultUrl,
      completed_at: new Date(),
    },
  });
}

async function fetchApiResult(url: string): Promise<string | null> {
  const response: AxiosResponse<any> = await axios.get(url);
  if (response.data instanceof Error) {
    return null;
  }
  return typeof response.data === 'string'
    ? response.data
    : JSON.stringify(response.data);
}

async function fetchScrapingResult(url: string): Promise<string | null> {
  const response: AxiosResponse<any> = await axios.get(url);
  const $ = cheerio.load(response.data);
  return $('#data').text();
}

const worker = new Worker<CndJobData>(
  'cndQueue',
  async (job: Job<CndJobData>) => {
    try {
      const { consultationId, organId } = job.data;
      let organ: any = null;

      try {
        organ = await prisma.organ.findFirst({
          where: { id: organId },
        });
      } catch (error: unknown) {
        console.error('Error fetching organ:', error);
        await updateConsultationStatus(consultationId, 'FAILED');
        return;
      }

      if (!organ) {
        await updateConsultationStatus(consultationId, 'FAILED');
        return;
      }

      // Converter para o tipo esperado
      const typedOrgan = organ as {
        integrationType: 'API' | 'SCRAPING';
        url: string;
      };

      let result: string | null = null;
      switch (typedOrgan.integrationType) {
        case 'API':
          result = await fetchApiResult(typedOrgan.url);
          break;
        case 'SCRAPING':
          result = await fetchScrapingResult(typedOrgan.url);
          break;
        default:
          throw new Error(
            `Invalid integration type: ${typedOrgan.integrationType}`,
          );
      }

      await updateConsultationStatus(
        consultationId,
        result ? 'COMPLETED' : 'FAILED',
        result ?? undefined,
      );
    } catch (error: unknown) {
      console.error('Error processing job:', error);
      if (job.data?.consultationId) {
        await updateConsultationStatus(job.data.consultationId, 'FAILED');
      }
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }
  },
);

worker.on('completed', (job: Job<CndJobData>) => {
  console.log(`Job ${job.id} completed!`);
});

worker.on('failed', (job: Job<CndJobData> | undefined, err: Error) => {
  console.error(`Job ${job?.id ?? 'unknown'} failed: ${err.message}`);
});

export default worker;
