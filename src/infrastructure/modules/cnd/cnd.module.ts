import { PrismaCndConsultationRepository } from '@/infrastructure/database/prisma/prisma-cnd-consultation.repository';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { CndController } from '@/interfaces/http/cnd/cnd.controller';

import { Module } from '@nestjs/common';
// Para testes:
// import { InMemoryCndConsultationRepository } from '@/infrastructure/repositories/in-memory-cnd-consultation.repository';

@Module({
  controllers: [CndController],
  providers: [
    CndConsultationService,
    {
      provide: 'CND_CONSULTATION_REPOSITORY',
      useClass: PrismaCndConsultationRepository, // ou InMemoryCndConsultationRepository
    },
  ],
  exports: [CndConsultationService],
})
export class CndModule {}
