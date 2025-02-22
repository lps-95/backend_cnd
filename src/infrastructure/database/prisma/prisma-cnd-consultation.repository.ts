import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

// Tipo auxiliar para o resultado do Prisma
type PrismaCndConsultation = {
  id: string;
  company_id: string;
  organ_id: string | null;
  status: string;
  requested_at: Date;
  result_url: string | null;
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
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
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
        // Se organ_id pode ser nulo, usamos a asserção não-nula (ajuste o modelo se necessário)
        organId: consultation.organ_id!,
        status: consultation.status,
        requestedAt: consultation.requested_at,
        resultUrl: consultation.result_url ?? undefined,
        completedAt: consultation.completed_at ?? undefined,
      });
    } catch (error: unknown) {
      console.error('Error in create:', error);
      throw error;
    }
  }

  async findMany(options: {
    skip: number;
    take: number;
    orderBy: { requested_at: 'desc' };
  }): Promise<CndConsultationEntity[]> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const consultations = (await this.prisma.cndConsultation.findMany({
        skip: options.skip,
        take: options.take,
        orderBy: options.orderBy,
      })) as PrismaCndConsultation[];

      return consultations.map((consultation) =>
        CndConsultationEntity.create({
          id: consultation.id,
          companyId: consultation.company_id,
          organId: consultation.organ_id!,
          status: consultation.status,
          requestedAt: consultation.requested_at,
          resultUrl: consultation.result_url ?? undefined,
          completedAt: consultation.completed_at ?? undefined,
        }),
      );
    } catch (error: unknown) {
      console.error('Error in findMany:', error);
      throw error;
    }
  }

  async findPendingByCompanyAndOrgan(
    companyId: string,
    organId: string,
  ): Promise<CndConsultationEntity | null> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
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
        organId: consultation.organ_id!,
        status: consultation.status,
        requestedAt: consultation.requested_at,
        resultUrl: consultation.result_url ?? undefined,
        completedAt: consultation.completed_at ?? undefined,
      });
    } catch (error: unknown) {
      console.error('Error in findPendingByCompanyAndOrgan:', error);
      throw error;
    }
  }

  async update(
    consultationId: string,
    data: { status: string; result_url?: string; completed_at?: Date },
  ): Promise<CndConsultationEntity> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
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
        organId: updated.organ_id!,
        status: updated.status,
        requestedAt: updated.requested_at,
        resultUrl: updated.result_url ?? undefined,
        completedAt: updated.completed_at ?? undefined,
      });
    } catch (error: unknown) {
      console.error('Error in update:', error);
      throw error;
    }
  }
}
