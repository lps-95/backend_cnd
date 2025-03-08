import { Module } from '@nestjs/common';

import { ScrapingController } from '@/interfaces/http/scraping/scraping.controller';
import { ScrapingService } from '@/infrastructure/services/scraping.service';
import { PrismaService } from '@/infrastructure/database/prisma.service';

@Module({
  controllers: [ScrapingController],
  providers: [ScrapingService, PrismaService],
  exports: [ScrapingService],
})
export class ScrapingModule {}
