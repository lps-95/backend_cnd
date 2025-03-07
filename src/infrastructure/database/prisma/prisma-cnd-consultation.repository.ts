import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import type { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PrismaCndConsultationRepository
  implements ICndConsultationRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CndConsultation): Promise<CndConsultation> {
    // Verifica se o pdf é de fato um Uint8Array e o converte para Buffer
    const pdfBuffer =
      data.pdf instanceof Uint8Array ? Buffer.from(data.pdf) : null;

    const created = await this.prisma.cndConsultation.create({
      data: {
        company_id: data.companyId,
        organ_id: data.organId,
        status: data.status,
        result_url: data.resultUrl,
        requested_at: data.requestedAt,
        completed_at: data.completedAt,
        pdf: pdfBuffer, // Passando o Buffer
      },
    });

    return CndConsultation.create(
      created.company_id,
      created.organ_id,
      created.status,
      created.result_url,
      created.requested_at,
      created.completed_at,
      created.pdf ? Buffer.from(created.pdf) : null,
    );
  }

  async findByCompanyId(companyId: string): Promise<CndConsultation[]> {
    const consultations = await this.prisma.cndConsultation.findMany({
      where: { company_id: companyId },
    });

    return consultations.map((consultation) =>
      CndConsultation.create(
        consultation.company_id,
        consultation.organ_id,
        consultation.status,
        consultation.result_url,
        consultation.requested_at,
        consultation.completed_at,
        consultation.pdf ? Buffer.from(consultation.pdf) : null,
      ),
    );
  }

  async findById(id: string): Promise<CndConsultation | null> {
    const consultation = await this.prisma.cndConsultation.findUnique({
      where: { id },
    });
    return consultation
      ? CndConsultation.create(
          consultation.company_id,
          consultation.organ_id,
          consultation.status,
          consultation.result_url,
          consultation.requested_at,
          consultation.completed_at,
          consultation.pdf ? Buffer.from(consultation.pdf) : null,
        )
      : null;
  }

  async findMany({
    skip,
    take,
    orderBy,
  }: {
    skip: number;
    take: number;
    orderBy: { requestedAt: 'asc' | 'desc' };
  }): Promise<CndConsultation[]> {
    const consultations = await this.prisma.cndConsultation.findMany({
      skip,
      take,
      orderBy: {
        requested_at: orderBy.requestedAt,
      },
    });

    return consultations.map((consultation) =>
      CndConsultation.create(
        consultation.company_id,
        consultation.organ_id,
        consultation.status,
        consultation.result_url,
        consultation.requested_at,
        consultation.completed_at,
        consultation.pdf ? Buffer.from(consultation.pdf) : null,
      ),
    );
  }
}
