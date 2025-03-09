import { CertificateScraper } from '@/application/scraping/configs/certificateScraper';
import { Logger } from '@/application/scraping/configs/logger';
import { filterOrgaos } from '@/application/scraping/filterOrgaos';
import { Injectable } from '@nestjs/common';
import orgaosList from 'src/application/scraping/organs.json';

@Injectable()
export class ScrapingService {
  getFilteredOrgaos(): any[] {
    return filterOrgaos(orgaosList);
  }

  async scrapeCertificates(organName: string): Promise<any[]> {
    // Encontre o órgão com base no nome
    const orgao = orgaosList.find(
      (o) => o.name.toLowerCase() === organName.toLowerCase(),
    );
    if (!orgao) {
      throw new Error('Órgão não encontrado');
    }

    // Configure a URL e os seletores; se tiver dados específicos, você pode usá-los aqui.
    const url = 'https://exemplo.com/' + encodeURIComponent(orgao.name);
    const selectors = {
      tableRows: '.certificates-table tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    };

    const scraper = new CertificateScraper({ url, selectors });
    try {
      const certificates = await scraper.scrapeCertificates();
      Logger.log(`Certidões para ${orgao.name}:`, certificates);
      return certificates;
    } catch (error) {
      Logger.error(`Erro no scraping de ${orgao.name}:`, error);
      throw error;
    }
  }
}
