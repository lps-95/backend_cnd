// src/infrastructure/modules/organ/organ.module.ts

import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { OrganService } from '@/infrastructure/services/organ.service';
import { RedisService } from '@/infrastructure/services/redis.service';
import { OrganController } from '@/interfaces/http/organ/organ.controller';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule, // Certifique-se de que as variáveis de ambiente estão disponíveis
    PrismaModule,
  ],
  controllers: [OrganController],
  providers: [OrganService, RedisService],
  exports: [OrganService],
})
export class OrganModule {}
