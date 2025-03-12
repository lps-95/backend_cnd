// src/infrastructure/modules/cnd/cnd.module.ts
import { PrismaCndConsultationRepository } from '@/infrastructure/database/prisma/prisma-cnd-consultation.repository';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { CndController } from '@/interfaces/http/cnd/cnd.controller';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

@Module({
  controllers: [CndController],
  imports: [
    // Registra a fila "cnd-consultation" para que o NestJS possa injetá-la
    BullModule.registerQueue({
      name: 'cnd-consultation',
    }),
  ],
  providers: [
    CndConsultationService,
    {
      provide: 'CND_CONSULTATION_REPOSITORY',
      useClass: PrismaCndConsultationRepository, // ou outro repositório que você queira usar para testes, como o InMemoryCndConsultationRepository
    },
  ],
  exports: [CndConsultationService],
})
export class CndModule {}
