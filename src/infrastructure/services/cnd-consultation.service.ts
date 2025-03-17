import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Queue } from 'bullmq';

const prisma = new PrismaClient();

@Injectable()
export class CndConsultationService {
  constructor(@InjectQueue('cnd-consultation') private readonly queue: Queue) {} // ✅ Correção

  // 🔍 Recupera o PDF do banco de dados
  async getPdfFromDatabase(consultationId: string): Promise<Buffer> {
    const consulta = await prisma.cndConsultation.findUnique({
      where: { id: consultationId },
    });

    if (!consulta || !consulta.pdf) {
      throw new NotFoundException('PDF não encontrado para esta consulta.');
    }

    return Buffer.from(consulta.pdf);
  }

  // 🛠️ Adiciona a consulta na fila
  async enqueueConsultation(companyId: string, organId: string): Promise<void> {
    console.log(
      `📌 Enfileirando consulta para companyId: ${companyId}, organId: ${organId}`,
    );

    await this.queue.add(
      'process-cnd',
      { companyId, organId },
      { removeOnComplete: true },
    );

    console.log('✅ Consulta enfileirada com sucesso!');
  }

  // 🏗️ Processa a consulta
  async processCndConsultation(companyId: string, organId: string) {
    console.log(`🔎 Processando consulta para ${companyId} - ${organId}`);

    // Busca a consulta no banco
    const consulta = await prisma.cndConsultation.findUnique({
      where: {
        company_id_organ_id: { company_id: companyId, organ_id: organId },
      },
    });

    if (!consulta) {
      throw new NotFoundException('Consulta de CND não encontrada.');
    }

    // Atualiza o status da consulta no banco
    await prisma.cndConsultation.update({
      where: { id: consulta.id },
      data: {
        status: 'COMPLETED',
      },
    });

    console.log('✅ Consulta processada com sucesso!');
  }
}
