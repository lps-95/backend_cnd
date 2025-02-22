import { CreateCndConsultationDTO } from '@/application/dtos/cnd-consultation.dto';
import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { cndQueue } from '@/queues/cnd.queue';
import { ConflictException, Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CreateCndConsultationUseCase {
  constructor(
    @Inject('CND_CONSULTATION_REPOSITORY')
    private readonly cndConsultationRepository: ICndConsultationRepository,
  ) {}

  async execute(dto: CreateCndConsultationDTO): Promise<CndConsultationEntity> {
    // Verifica se já existe uma consulta pendente para a mesma empresa e órgão
    const existing =
      await this.cndConsultationRepository.findPendingByCompanyAndOrgan(
        dto.companyId,
        dto.organId,
      );
    if (existing) {
      throw new ConflictException(
        'Já existe uma consulta pendente para essa empresa e órgão.',
      );
    }

    // Cria a consulta com status PENDING
    const consultation = await this.cndConsultationRepository.create({
      companyId: dto.companyId,
      organId: dto.organId,
      status: 'PENDING',
    });

    // Enfileira a tarefa para processamento assíncrono
    const queue = cndQueue;
    await queue.add('process-consultation', {
      consultationId: consultation.id,
      companyId: dto.companyId,
      organId: dto.organId,
    });

    return consultation;
  }
}
