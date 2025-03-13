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
    checkBoxSelector?: string; // Adicionando para checkboxes necessários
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
      cnpjInput: '#campoCnpj',
      nameInput: '#campoNome',
      submitButton: '#btnEnviar',
      certidaoLink: 'a[href*="certidao"]',
      captcha: '#captchaImg',
      captchaInput: '#campoCaptcha',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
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
      cnpjInput: '#cpfCnpj',
      submitButton: '#consultar',
      checkBoxSelector: 'td[role="cell"] input[type="checkbox"][value="8"]', // 🔹 Confirme no DevTools se é o correto!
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
      cpfInput: '#EmissaoCpf', // Caso precise preencher CPF também
      submitButton: '#submitBtn',
      certidaoLink: 'a[href*="download"]', // Se houver link de download
      tableRows: '', // ✅ Adicionado para evitar erro
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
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
    name: 'JUSTIÇA FEDERAL DO RIO DE JANEIRO',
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
    name: 'FOMENTO PARANÁ',
    url: 'https://www.fomento.pr.gov.br/Certidao-Negativa',
    city: '',
    state: 'PR',
    certificate: 'Certidão Negativa De Débito - Municipal',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cpfCnpj',
      submitButton: '#btnPesquisar',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'INSTITUTO AGUÁ E TERRA - IAT',
    url: 'https://celepar7.pr.gov.br/cniap/requer.asp',
    city: '',
    state: 'PR',
    certificate: 'Certidão Negativa de Débitos Ambientais',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cpfCnpj',
      submitButton: '#btnPesquisar',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'MINISTÉRIO PÚBLICO FEDERAL',
    url: 'https://aplicativos.mpf.mp.br/ouvidoria/app/cidadao/certidao',
    city: '',
    state: '',
    certificate: 'Certidão Negativa de Feitos',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cpfCnpj',
      submitButton: '#btnPesquisar',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'RECEITA FEDERAL',
    url: 'https://solucoes.receita.fazenda.gov.br/Servicos/certidaointernet/PJ/EmitirPGFN',
    city: '',
    state: '',
    certificate:
      'Certidão de Débitos Relativos a Créditos Tributários Federais e à Dívida Ativa da União',
    type: 'ROBÔ',
    robot: 'SIM',
    selectors: {
      cnpjInput: '#NI', // Campo de entrada do CNPJ
      submitButton: '#validar', // Botão de "Consultar"
      tableRows: '.certs tbody tr', // (Ajuste se necessário)
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]', // Se houver link de download
    },
  },
  {
    name: 'JUCESP',
    url: 'https://www.jucesp.sp.gov.br/certidao',
    city: '',
    state: 'SP',
    certificate: 'Certidão Simplificada',
    type: 'ROBÔ',
    robot: 'SIM',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#consultar',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'PROCURADORIA GERAL DO ESTADO DE SÃO PAULO',
    url: 'https://www.pge.sp.gov.br/certidao',
    city: '',
    state: 'SP',
    certificate: 'Certidão Negativa de Débitos em Dívida Ativa',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#documento',
      submitButton: '#btnConsulta',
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
