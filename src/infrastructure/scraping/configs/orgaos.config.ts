export interface ScraperConfig {
  name: string;
  url: string;
  city: string;
  state: string;
  certificate: string | string[];
  type: 'MANUAL' | 'ROBÔ' | 'BPO';
  robot: 'SIM' | 'NÃO';
  selectors: {
    cnpjInput?: string;
    submitButton?: string;
    resultArea?: string;
    tableRows?: string;
    certificateNumber?: string;
    issuedDate?: string;
    validUntil?: string;
    captcha?: string;
    captchaInput?: string;
    certidaoLink?: string;
    ufInput?: string;
    cpfInput?: string;
    nameInput?: string;
    checkBoxSelector?: string;
    cnpjRadio?: string;
    cpfRadio?: string;
  };
}

export const SCRAPER_CONFIGS: ReadonlyArray<ScraperConfig> = [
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
      cnpjInput: '#cpfCnpj',
      submitButton: '#consultar',
      checkBoxSelector: 'td[role="cell"] input[type="checkbox"][value="8"]',
      tableRows: '.b-table tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SECRETARIA DA FAZENDA - PR',
    url: 'http://www.cdw.fazenda.pr.gov.br/cdw/emissao/certidaoAutomatica',
    city: 'Curitiba',
    state: 'PR',
    certificate: 'Certidão de Débitos Tributários e de Dívida Ativa Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#EmissaoCnpj',
      cpfInput: '#EmissaoCpf',
      submitButton: '#submitBtn',
      certidaoLink: 'a[href*="download"]',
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
  {
    name: 'SEFAZ-PE - ESTADUAL',
    url: 'https://efisco.sefaz.pe.gov.br/sfi_trb_gpf/PREmitirCertidaoNegativaNarrativaDebitoFiscal',
    city: '',
    state: 'PE',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultado tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-PB - ESTADUAL',
    url: 'https://www.sefaz.pb.gov.br/servirtual/certidoes/emissao-de-certidao-de-debitos-cidadao',
    city: '',
    state: 'PB',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'BPO',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultado tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-PI - ESTADUAL',
    url: 'URL_DA_SEFAZ_PI_ESTADUAL',
    city: '',
    state: 'PI',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultado tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
];

export const DEFAULT_PLAYWRIGHT_OPTIONS = {
  headless: false,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-extensions',
    '--disable-infobars',
    '--disable-dev-shm-usage',
  ],
};
