import type { Orgao } from '@/domain/interfaces/organ.interface';
import type { Certificate } from '@/domain/interfaces/scraping-result.interface';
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
