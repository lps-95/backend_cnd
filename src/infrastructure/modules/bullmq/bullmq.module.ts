import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

@Module({
  providers: [
    {
      provide: 'CND_QUEUE',
      useFactory: (configService: ConfigService) => {
        return new Queue('cnd-consultation', {
          connection: {
            host: configService.get('REDIS_HOST'),
            port: configService.get('REDIS_PORT'),
          },
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: ['CND_QUEUE'],
})
export class BullMqModule {}

