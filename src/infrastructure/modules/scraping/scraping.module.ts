import { PrismaService } from '@/infrastructure/database/prisma.service';
import { PrismaScrapingRepository } from '@/infrastructure/database/prisma/prisma-scraping.repository';
import { ScrapingService } from '@/infrastructure/services/scraping.service';
import { ScrapingController } from '@/interfaces/http/scraping/scraping.controller';
import { Module } from '@nestjs/common';

@Module({
  providers: [
    PrismaService,
    ScrapingService,
    {
      provide: 'SCRAPING_REPOSITORY', // 🔹 Definindo um token de injeção correto
      useClass: PrismaScrapingRepository,
    },
  ],
  controllers: [ScrapingController],
  exports: [ScrapingService, 'SCRAPING_REPOSITORY'],
})
export class ScrapingModule {}
