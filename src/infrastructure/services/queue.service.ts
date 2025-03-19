import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class ConsultationQueueService {
  private queue: Queue;

  constructor() {
    this.queue = new Queue('cnd-consultation', {
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT) || 6379,
      },
    });
  }

  async addConsultationJob(data: { companyId: string; organId: string }) {
    await this.queue.add('process-consultation', data);
  }
}

