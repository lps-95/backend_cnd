// src/modules/queue/queue.module.ts
import { CndModule } from '@/infrastructure/modules/cnd/cnd.module'; // ✅ Importa o CndModule
import { BullModule } from '@nestjs/bullmq';
import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CndConsultationProcessor } from './cnd-consultation.processor';

@Module({
  imports: [
    ConfigModule,
    forwardRef(() => CndModule), // ✅ Evita dependência circular
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST'),
          port: configService.get<number>('REDIS_PORT'),
          password: configService.get('REDIS_PASSWORD'),
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue({
      name: 'cnd-consultation',
    }),
  ],
  providers: [CndConsultationProcessor],
  exports: [BullModule, CndConsultationProcessor],
})
export class QueueModule {}
