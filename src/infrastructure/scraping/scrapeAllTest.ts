// // src/infrastructure/scraping/scrapeAllTest.ts

// import { CertificateScraper } from './configs/certificateScraper';
// import { Logger } from './configs/logger';
// import { SCRAPER_CONFIGS } from './configs/orgaos.config';

// async function scrapeAllAgencies() {
//   for (const config of SCRAPER_CONFIGS) {
//     // Para testes, definimos um CNPJ fictício. Na aplicação real, passe o CNPJ da empresa.
//     const companyCNPJ = '12345678000195';

//     Logger.log(`Iniciando scraping para: ${config.name}`);
//     Logger.log(`URL: ${config.url}`, 'INFO');
//     Logger.log(`Seletores: ${JSON.stringify(config.selectors)}`, 'INFO');

//     const scraper = new CertificateScraper({
//       url: config.url,
//       selectors: config.selectors,
//       cnpj: companyCNPJ, // Será usado se os seletores do formulário estiverem definidos
//     });

//     try {
//       const certificates = await scraper.scrapeCertificates();
//       Logger.log(
//         `Certidões para ${config.name}: ${JSON.stringify(certificates)}`,
//       );
//     } catch (error) {
//       Logger.error(`Erro no scraping de ${config.name}: ${error}`);
//     }
//   }
// }

// scrapeAllAgencies().catch((err) =>
//   Logger.error('Erro geral no scraping:', err),
// );

