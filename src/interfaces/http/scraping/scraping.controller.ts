
import {
  Certificate,
  Orgao,
} from '@/domain/interfaces/scraping-result.interface';
import { ScrapingService } from '@/infrastructure/services/scraping.service';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @Get('organs')
  getOrganCertificates(): Orgao[] {
    return this.scrapingService.getFilteredOrgaos();
  }

  @Get('certificates/:organName')
  async scrapeCertificates(
    @Param('organName') organName: string,
  ): Promise<Certificate[]> {
    return this.scrapingService.scrapeCertificates(organName);
  }
}
=======
import { ScrapingResult } from '@/domain/interfaces/scraping-result.interface';
import { ScrapingService } from '@/infrastructure/services/scraping.service';
import { Controller, Get } from '@nestjs/common';

@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @Get('organs')
  async getOrganCertificates(): Promise<ScrapingResult[]> {
    return await this.scrapingService.getFilteredOrgaos();
  }
}
