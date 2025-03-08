export interface ScraperConfig {
  name: string;
  url: string;
  selectors: {
    tableRows: string;
    certificateNumber: string;
    issuedDate: string;
    validUntil: string;
  };
}

// Exemplo de alguns itens – complete até 40 (ou gere dummy se faltar)
export const SCRAPER_CONFIGS: ScraperConfig[] = [
  {
    name: '1º OFÍCIO DISTRIBUIDOR DE CURITIBA',
    url: 'https://www.1distribuidorcuritiba.com.br/default/index.php',
    selectors: {
      tableRows: '.certificates-table tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    },
  },
  {
    name: 'CONTROLADORIA GERAL DA UNIÃO',
    url: 'https://cgu.example.com/certificates',
    selectors: {
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    },
  },
  // ... outros órgãos – complete ou gere dummy para chegar a 40 itens.
];

// Se necessário, complete com dummy:
while (SCRAPER_CONFIGS.length < 40) {
  SCRAPER_CONFIGS.push({
    name: `Dummy Orgão ${SCRAPER_CONFIGS.length + 1}`,
    url: `https://dummy${SCRAPER_CONFIGS.length + 1}.example.com/certificates`,
    selectors: {
      tableRows: '.dummy-table tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    },
  });
}

export const DEFAULT_PUPPETEER_OPTIONS = {
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
};
