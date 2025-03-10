import {
  Certificate,
  Orgao,
} from '@/domain/interfaces/scraping-result.interface';
import { CertificateScraper } from '@/infrastructure/scraping/configs/certificateScraper';
import { Logger } from '@/infrastructure/scraping/configs/logger';
import { filterOrgaos } from '@/infrastructure/scraping/filterOrgaos';
import { Injectable } from '@nestjs/common';
import orgaosList from '../../../prisma/organs.json';

@Injectable()
export class ScrapingService {
  getFilteredOrgaos(): Orgao[] {
    return filterOrgaos(orgaosList) as Orgao[];
  }

  async scrapeCertificates(organName: string): Promise<Certificate[]> {
    const orgao = orgaosList.find(
      (o) => o.name.toLowerCase() === organName.toLowerCase(),
    ) as Orgao;

    if (!orgao) {
      throw new Error(`Órgão "${organName}" não encontrado`);
    }

    const url = `https://exemplo.com/${encodeURIComponent(orgao.name)}`;

    const selectors = {
      tableRows: '.certificates-table tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    };

    const scraper = new CertificateScraper({ url, selectors });

    try {
      const certificates: Certificate[] = await scraper.scrapeCertificates();
      Logger.log(`Certidões para ${orgao.name}:`, certificates);
      return certificates;
    } catch (error) {
      Logger.error(`Erro no scraping de ${orgao.name}:`, error);
      throw error;
    }
  }
}
