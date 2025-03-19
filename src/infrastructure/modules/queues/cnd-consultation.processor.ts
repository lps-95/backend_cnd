import { PrismaService } from '@/infrastructure/database/prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class CndConsultationService {
  constructor(
    private readonly prisma: PrismaService, // ✅ Usando PrismaService para evitar múltiplas conexões
    @InjectQueue('cnd-consultation') private readonly queue: Queue,
  ) {}

  // 🔍 Recupera o PDF do banco de dados
  async getPdfFromDatabase(consultationId: string): Promise<Buffer> {
    const consulta = await this.prisma.cndConsultation.findUnique({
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
      { removeOnComplete: true, attempts: 3, backoff: 5000 }, // ✅ Adicionado retry automático
    );

    console.log('✅ Consulta enfileirada com sucesso!');
  }

  // 🏗️ Processa a consulta
  async processCndConsultation(companyId: string, organId: string) {
    console.log(`🔎 Processando consulta para ${companyId} - ${organId}`);

    // 🔍 Busca a consulta no banco usando chave composta corretamente
    const consulta = await this.prisma.cndConsultation.findFirst({
      where: {
        company_id: companyId,
        organ_id: organId,
      },
    });

    if (!consulta) {
      throw new NotFoundException('Consulta de CND não encontrada.');
    }

    // ⏳ Atualiza o status da consulta no banco
    await this.prisma.cndConsultation.update({
      where: { id: consulta.id },
      data: {
        status: 'COMPLETED',
      },
    });

    console.log('✅ Consulta processada com sucesso!');
  }
}
