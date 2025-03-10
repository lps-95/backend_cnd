// scrapeAll.ts

import { Orgao } from '@/domain/interfaces/organ.interface';
import { CertificateScraper } from '@/infrastructure/scraping/configs/certificateScraper';
import { Logger } from '@/infrastructure/scraping/configs/logger';
import { filterOrgaos } from '@/infrastructure/scraping/filterOrgaos';
import orgaosList from '../../../prisma/organs.json';

console.log('Total de órgãos:', orgaosList.length);
console.log('Órgãos filtrados:', filterOrgaos(orgaosList));

async function scrapeAllAgencies() {
  const filteredOrgaos: Orgao[] = filterOrgaos(orgaosList);
  Logger.log(`Total de órgãos após filtragem: ${filteredOrgaos.length}`);

  for (const orgao of filteredOrgaos) {
    Logger.log(`Iniciando scraping para: ${orgao.name}`);

    // Exemplo de montagem de URL e seletores.
    // Se cada órgão tiver informações específicas, você pode incluir esses dados no JSON ou configurar uma lógica aqui.
    const url = 'https://exemplo.com/' + encodeURIComponent(orgao.name); // Substitua pela URL real para o órgão
    const selectors = {
      tableRows: '.certificates-table tbody tr', // Ajuste conforme a estrutura do site do órgão
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    };

    const scraper = new CertificateScraper({ url, selectors });
    try {
      const certificates = await scraper.scrapeCertificates();
      Logger.log(`Certidões para ${orgao.name}:`, certificates);
      // Aqui você pode salvar ou processar os dados conforme sua necessidade.
    } catch (error) {
      Logger.error(`Erro no scraping de ${orgao.name}:`, error);
    }
  }
}

scrapeAllAgencies().catch((err) => Logger.error('Erro geral:', err));
