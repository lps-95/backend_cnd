export interface ScraperConfig {
  name: string;
  url: string;
  city: string;
  state: string;
  certificate: string;
  type: 'MANUAL' | 'ROBÔ' | 'BPO';
  robot: 'SIM' | 'NÃO';
  selectors: {
    cnpjInput?: string;
    submitButton?: string;
    resultArea?: string;
    tableRows: string;
    certificateNumber: string;
    issuedDate: string;
    validUntil: string;
    captcha?: string;
    captchaInput?: string;
    certidaoLink?: string;
    ufInput?: string;
  };
}

export const SCRAPER_CONFIGS: ScraperConfig[] = [
  {
    name: '1º OFÍCIO DISTRIBUIDOR DE CURITIBA',
    url: 'https://www.1distribuidorcuritiba.com.br/default/index.php',
    city: 'Curitiba',
    state: 'PR',
    certificate: 'Certidão Estadual de Distribuição de Ações Cíveis 2º Grau',
    type: 'MANUAL',
    robot: 'NÃO',
    selectors: {
      cnpjInput: 'input[name="cnpj"]',
      submitButton: '#submit',
      tableRows: '.certificates-table tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    },
  },
  {
    name: 'CAIXA ECONÔMICA FEDERAL',
    url: 'https://consulta-crf.caixa.gov.br/consultacrf/pages/consultaEmpregador.jsf',
    city: '',
    state: '',
    certificate: 'Certidão de Regularidade do Empregador - FGTS',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#mainForm\\:txtInscricao1',
      ufInput: '#mainForm\\:uf',
      submitButton: '#mainForm\\:btnConsultar',
      captcha: '#captchaImg_N2',
      captchaInput: '#mainForm\\:txtCaptcha',
      certidaoLink: 'a[href*="certidao"]',
      tableRows: '#tbl tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
    },
  },
  {
    name: 'CONTROLADORIA GERAL DA UNIÃO',
    url: 'https://certidoes.cgu.gov.br',
    city: '',
    state: '',
    certificate: 'Certidão Negativa Correcional',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: 'input[name="cnpj"]',
      submitButton: '#consultar',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]', // 🔹 **Usando um seletor mais genérico**
    },
  },
  {
    name: 'FOMENTO PARANÁ',
    url: 'http://www.cdw.fazenda.pr.gov.br/cdw/emissao/certidaoAutomatica',
    city: '',
    state: '',
    certificate: 'Certidão Negativa De Débito - Municipal',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#emitirCertidao',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a.download-certidao',
    },
  },
  {
    name: 'IBAMA',
    url: 'https://servicos.ibama.gov.br/sicafiext/sistema.php',
    city: '',
    state: '',
    certificate: 'Certidão Negativa De Débito',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: 'input[name="cnpj"]',
      submitButton: '#btnPesquisar',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
];

export const DEFAULT_PUPPETEER_OPTIONS = {
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-extensions',
    '--disable-infobars',
    '--disable-dev-shm-usage',
  ],
};
