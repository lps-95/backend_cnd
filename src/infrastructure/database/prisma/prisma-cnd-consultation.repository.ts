// src/infrastructure/database/prisma/prisma-cnd-consultation.repository.ts
import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

type PrismaCndConsultation = {
  id: string;
  company_id: string;
  organ_id: string | null;
  status: string;
  result_url: string | null;
  requested_at: Date;
  completed_at: Date | null;
};

@Injectable()
export class PrismaCndConsultationRepository
  implements ICndConsultationRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    companyId: string;
    organId: string;
    status: string;
  }): Promise<CndConsultationEntity> {
    const consultation = (await this.prisma.cndConsultation.create({
      data: {
        company_id: data.companyId,
        organ_id: data.organId,
        status: data.status,
      },
    })) as PrismaCndConsultation;

    return CndConsultationEntity.create({
      id: consultation.id,
      companyId: consultation.company_id,
      organId: consultation.organ_id,
      status: consultation.status,
      resultUrl: consultation.result_url,
      requestedAt: consultation.requested_at,
      completedAt: consultation.completed_at,
    });
  }

  async findMany(options: {
    skip: number;
    take: number;
    orderBy: { requested_at: 'desc' };
  }): Promise<CndConsultationEntity[]> {
    const consultations = (await this.prisma.cndConsultation.findMany({
      skip: options.skip,
      take: options.take,
      orderBy: options.orderBy,
    })) as PrismaCndConsultation[];

    return consultations.map((c) =>
      CndConsultationEntity.create({
        id: c.id,
        companyId: c.company_id,
        organId: c.organ_id,
        status: c.status,
        resultUrl: c.result_url,
        requestedAt: c.requested_at,
        completedAt: c.completed_at,
      }),
    );
  }

  async findPendingByCompanyAndOrgan(
    companyId: string,
    organId: string,
  ): Promise<CndConsultationEntity | null> {
    const consultation = (await this.prisma.cndConsultation.findFirst({
      where: {
        company_id: companyId,
        organ_id: organId,
        status: 'PENDING',
      },
    })) as PrismaCndConsultation | null;

    if (!consultation) return null;
    return CndConsultationEntity.create({
      id: consultation.id,
      companyId: consultation.company_id,
      organId: consultation.organ_id,
      status: consultation.status,
      resultUrl: consultation.result_url,
      requestedAt: consultation.requested_at,
      completedAt: consultation.completed_at,
    });
  }

  async update(
    consultationId: string,
    data: { status: string; result_url?: string; completed_at?: Date },
  ): Promise<CndConsultationEntity> {
    const updated = (await this.prisma.cndConsultation.update({
      where: { id: consultationId },
      data: {
        status: data.status,
        result_url: data.result_url,
        completed_at: data.completed_at,
      },
    })) as PrismaCndConsultation;

    return CndConsultationEntity.create({
      id: updated.id,
      companyId: updated.company_id,
      organId: updated.organ_id,
      status: updated.status,
      resultUrl: updated.result_url,
      requestedAt: updated.requested_at,
      completedAt: updated.completed_at,
    });
  }

  async findById(
    consultationId: string,
  ): Promise<CndConsultationEntity | null> {
    const consultation = (await this.prisma.cndConsultation.findUnique({
      where: { id: consultationId },
    })) as PrismaCndConsultation | null;

    if (!consultation) return null;
    return CndConsultationEntity.create({
      id: consultation.id,
      companyId: consultation.company_id,
      organId: consultation.organ_id,
      status: consultation.status,
      resultUrl: consultation.result_url,
      requestedAt: consultation.requested_at,
      completedAt: consultation.completed_at,
    });
  }
}
