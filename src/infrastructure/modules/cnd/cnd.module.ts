// src/infrastructure/modules/cnd/cnd.module.ts
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { CndController } from '@/interfaces/http/cnd/cnd.controller';

import { Module } from '@nestjs/common';
import { QueueModule } from '../queues/queue.module';

@Module({
  imports: [QueueModule], // ✅ Agora o CndModule pode usar as filas
  controllers: [CndController],
  providers: [CndConsultationService],
  exports: [CndConsultationService],
})
export class CndModule {}
