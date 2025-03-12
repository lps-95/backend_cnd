// // src/infrastructure/scraping/scrapeAll.ts

// import { Orgao } from '@/domain/interfaces/organ.interface';
// import { Logger } from '@/infrastructure/scraping/configs/logger';
// import orgaosList from '../../../prisma/organs.json'; // Certifique-se do caminho correto
// import { CertificateScraper } from './configs/certificateScraper';
// import { SCRAPER_CONFIGS } from './configs/orgaos.config';
// import { filterOrgaos } from './filterOrgaos';

// // Extendendo a interface Orgao para incluir propriedades opcionais
// interface ExtendedOrgao extends Orgao {
//   url?: string;
//   selectors?: {
//     cnpjInput?: string;
//     submitButton?: string;
//     resultArea?: string;
//     tableRows?: string;
//     certificateNumber?: string;
//     issuedDate?: string;
//     validUntil?: string;
//   };
// }

// console.log('Total de órgãos lidos:', orgaosList.length);

// // Filtra os órgãos conforme sua lógica (por exemplo, por cidade ou palavra-chave)
// const filteredOrgaos: ExtendedOrgao[] = filterOrgaos(
//   orgaosList,
// ) as ExtendedOrgao[];

// // Mapeia os órgãos que não possuem URL ou seletores usando os dados de SCRAPER_CONFIGS
// filteredOrgaos.forEach((orgao) => {
//   if (!orgao.url) {
//     const configMatch = SCRAPER_CONFIGS.find(
//       (config) => config.name.toLowerCase() === orgao.name.toLowerCase(),
//     );
//     if (configMatch) {
//       orgao.url = configMatch.url;
//       orgao.selectors = configMatch.selectors;
//     }
//   }
// });

// Logger.log(
//   `Total de órgãos após filtragem e mapeamento: ${filteredOrgaos.length}`,
// );

// // Define um conjunto de seletores default para os casos em que não haja os campos de formulário
// const defaultSelectors = {
//   cnpjInput: '#cnpj-input', // Ajuste conforme o seletor real do input do CNPJ
//   submitButton: '#consult-button', // Seletor do botão de consulta
//   resultArea: '#results', // Seletor da área onde os resultados serão exibidos
//   tableRows: '.certificates-table tbody tr',
//   certificateNumber: 'td:nth-child(1)',
//   issuedDate: 'td:nth-child(2)',
//   validUntil: 'td:nth-child(3)',
// };

// export async function scrapeAllAgencies() {
//   for (const orgao of filteredOrgaos) {
//     // Verifica se a URL está definida
//     if (!orgao.url) {
//       Logger.error(
//         `URL não definida para o órgão: ${orgao.name}. Pulando este órgão.`,
//       );
//       continue;
//     }
//     const url = orgao.url;
//     // Usa os seletores do órgão se existirem; caso contrário, usa os defaults
//     const selectors = {
//       ...defaultSelectors,
//       ...orgao.selectors,
//     };

//     Logger.log(`Iniciando scraping para: ${orgao.name}`);
//     Logger.log(`URL: ${url}`, 'INFO');
//     Logger.log(`Seletores: ${JSON.stringify(selectors)}`, 'INFO');

//     // Exemplo: suponha que o CNPJ da empresa seja obtido de outra fonte.
//     // Aqui, usamos um CNPJ fictício para testar.
//     const companyCNPJ = '12345678000195';

//     // Cria o scraper com a configuração completa
//     const scraper = new CertificateScraper({
//       url,
//       // Aqui você pode estender a interface de CertificateScraperConfig para incluir o campo cnpj,
//       // ou, alternativamente, usar o método fillFormAndSubmit para preencher o formulário.
//       selectors,
//       cnpj: companyCNPJ, // caso o método utilize essa propriedade para preencher o formulário
//     });
//     try {
//       const certificates = await scraper.scrapeCertificates();
//       Logger.log(
//         `Certidões para ${orgao.name}: ${JSON.stringify(certificates)}`,
//       );
//       // Aqui você pode salvar ou processar os dados conforme sua necessidade.
//     } catch (error) {
//       Logger.error(`Erro no scraping de ${orgao.name}: ${error}`);
//     }
//   }
// }

// scrapeAllAgencies().catch((err) =>
//   Logger.error('Erro geral no scraping:', err),
// );
