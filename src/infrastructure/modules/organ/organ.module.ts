// src/infrastructure/services/organ.module.ts
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { OrganService } from '@/infrastructure/services/organ.service';
import { Module } from '@nestjs/common';

@Module({
  providers: [OrganService, PrismaService],
  exports: [OrganService],
})
export class OrganModule {}
