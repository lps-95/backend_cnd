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
      tableRows: '',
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
    name: 'SEFAZ-BA',
    url: 'https://servicos.sefaz.ba.gov.br/sistemas/DSCRE/Modulos/Publico/EmissaoCertidao.aspx',
    city: '',
    state: 'BA',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#consultar',
      tableRows: '#resultado tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-DF',
    url: 'https://ww1.receita.fazenda.df.gov.br/cidadao/certidoes/Certidao',
    city: '',
    state: 'SP',
    certificate: [
      'Certidão Negativa De Débito - Estadual',
      'Certidão Negativa de Débitos em Dívida Ativa',
    ],
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultadoTabela tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-MG',
    url: 'https://www2.fazenda.mg.gov.br/sol/ctrl/SOL/CDT/SERVICO_829?ACAO=INICIAR',
    city: '',
    state: 'MG',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultadoTabela tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-RJ',
    url: 'https://crf-unificada-web.fazenda.rj.gov.br/crf-unificada-web/#/',
    city: '',
    state: 'RJ',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultadoTabela tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-ES',
    url: 'https://s2-internet.sefaz.es.gov.br/certidao/cnd',
    city: '',
    state: 'RJ',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultadoTabela tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'PREFEITURA DE CURITIBA',
    url: 'https://cnd-cidadao.curitiba.pr.gov.br/Certidao/SolicitarCnpj',
    city: '',
    state: 'PR',
    certificate: 'Certidão Negativa De Débito - Municipal',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultadoTabela tr',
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
      cnpjInput: '#NI',
      submitButton: '#validar',
      tableRows: '.certs tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'TRIBUNAL DE CONTAS DA UNIÃO (TCU)',
    url: 'https://contasirregulares.tcu.gov.br/ordsext/f?p=105:21:14664265515017::::P21_TIPO:CNPJ',
    city: '',
    state: '',
    certificate: 'Certidão de Contas Julgadas Irregulares',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#P21_CNPJ_CJI',
      cnpjRadio: '#P21_TIPO_0',
      cpfRadio: '#P21_TIPO_1',
      submitButton:
        'button.t-Button.t-Button--icon.t-Button--iconLeft.t-Button--hot',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
      certidaoLink: '',
    },
  },
  {
    name: 'TRIBUNAL DE CONTAS DA UNIÃO (TCU) - CERTIDÃO NEGATIVA DE LICITANTES INIDÔNEOS',
    url: 'https://contas.tcu.gov.br/ords/f?p=1660:3:110397710195631::::P3_TIPO_RELACAO:INIDONEO',
    city: '',
    state: '',
    certificate: 'Certidão Negativa de Licitantes Inidôneos',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#P21_CNPJ_CJI',
      cnpjRadio: '#P21_TIPO_0',
      cpfRadio: '#P21_TIPO_1',
      submitButton:
        'button.t-Button.t-Button--icon.t-Button--iconLeft.t-Button--hot',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
      certidaoLink: '',
    },
  },

  {
    name: 'TRIBUNAL DE CONTAS DO ESTADO DO PARANÁ',
    url: 'https://certidoes-apf.apps.tcu.gov.br', // Ajuste se for a URL correta
    city: '',
    state: 'PR',
    certificate: 'Certidão Negativa de Licitantes Inidôneos',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#numero-cnpj',
      submitButton: 'button:has-text("Consultar")',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
      certidaoLink: '',
    },
  },
  {
    name: 'TRIBUNAL REGIONAL DO TRABALHO DA 9ª REGIÃO - PR',
    url: 'https://pje.trt9.jus.br/certidoes/trabalhista/emissao',
    city: 'Curitiba',
    state: 'PR',
    certificate: 'Certidão de Ações Trabalhistas',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      // Por exemplo:
      // radioCnpj: '#mat-radio-6',  // "Raiz do CNPJ"
      // radioCpf: '#mat-radio-7',   // "CPF"
      // radioNome: '#mat-radio-8',  // "Nome completo"
      // inputDocumento: '#mat-input-2',
      // recaptchaSelector: '#g-recaptcha-response-1',
      // emitirButton: 'button.mat-raised-button.mat-primary',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
      certidaoLink: '',
    },
  },
  {
    name: 'TRIBUNAL SUPERIOR DO TRABALHO',
    url: 'https://cndt-certidao.tst.jus.br/inicio.faces',
    city: '',
    state: '',
    certificate: 'Certidão Negativa de Débitos Trabalhistas',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      // Por exemplo:
      // radioCnpj: '#mat-radio-6',  // "Raiz do CNPJ"
      // radioCpf: '#mat-radio-7',   // "CPF"
      // radioNome: '#mat-radio-8',  // "Nome completo"
      // inputDocumento: '#mat-input-2',
      // recaptchaSelector: '#g-recaptcha-response-1',
      // emitirButton: 'button.mat-raised-button.mat-primary',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
      certidaoLink: '',
    },
  },
  {
    name: 'SEFAZ-AM',
    url: 'https://sistemas.sefaz.am.gov.br/GAE/mnt/dividaAtiva/certidaoNegativa/emitirCertidaoNegativaNaoContPortal.do',
    city: '',
    state: 'AM',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'BPO',
    robot: 'NÃO',
    selectors: {
      // Ajuste caso precise usar o "name" ou "id" do input
      cnpjInput: '#nrDocumento', // ou 'input[name="nrDocumento"]'
      checkBoxSelector: '#csCompleto', // se quiser marcar a CND completa
      submitButton: 'button[type="submit"][name="method"][value="emitir"]',
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
      // Se precisar de mais seletores, adicione aqui
    },
  },

  {
    name: 'PROCURADORIA GERAL DO MUNICIPIO DO RIO DE JANEIRO',
    url: 'http://www.consultadividaativa.rj.gov.br/RDGWEBLNX/servlet/StartCISPage?PAGEURL=/cisnatural/NatLogon.html&xciParameters.natsession=Solicitar_Certidao',
    city: 'Rio de Janeiro',
    state: 'RJ',
    certificate: 'Certidão Negativa De Débito - Municipal',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      /**
       * Abaixo alguns seletores importantes, de acordo com o HTML fornecido.
       * Ajuste conforme a necessidade real.
       */
      // Select para escolher "Pessoa Juridica"
      checkBoxSelector: '#CDYN_35',

      // Campo de Razão Social
      nameInput: '#F_67',

      // Campo de CNPJ
      cnpjInput: '#F_73',

      // Campo de captcha
      captchaInput: '#F_128',

      // Botão "Avançar"
      submitButton: '#B_136',

      // Você pode ou não precisar destes abaixo, mas os deixamos conforme a interface:
      tableRows: '',
      certificateNumber: '',
      issuedDate: '',
      validUntil: '',
    },
  },

  {
    name: 'IBAMA - CR',
    url: 'https://servicos.ibama.gov.br/ctf/publico/certificado_regularidade_consulta.php',
    city: '',
    state: '',
    certificate: 'Certificado de Regularidade',
    type: 'ROBÔ',
    robot: 'SIM',
    selectors: {
      cnpjInput: '#num_cpf_cnpj',
      submitButton: '#btnPesquisa',
      // Os demais seletores podem ser adicionados se necessário para outros usos.
      tableRows: '.resultado tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certificado"]',
    },
  },
  {
    name: 'PREFEITURA DE MANAUS',
    url: 'https://manausatende.manaus.am.gov.br/servicoJanela.php?servico=257', // ou a URL real
    city: 'Manaus',
    state: 'AM',
    certificate: 'Certidão Negativa De Débito - Municipal',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      // Ajuste se precisar
      cnpjInput: '#vNRFILTRO',
      submitButton: 'input[name="BTNCONSULTAR"]',
      tableRows: '.ResultadoCertidao tr', // ou outro seletor do resultado
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      captcha: '#captchaImage img',
      captchaInput: '#_cfield',
    },
  },

  // Exemplo de SEFAZ-PA (para os dois tipos, se o fluxo for o mesmo, pode ser implementado em uma única classe ou diferenciado se necessário)
  {
    name: 'SEFAZ-PA - Estadual',
    url: 'https://app.sefa.pa.gov.br/emissao-certidao/template.action', // insira a URL correta
    city: '',
    state: 'PA',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '.resultadoTabela tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-PA - Natureza não Tributária',
    url: 'https://www.sefaz.pb.gov.br/servirtual/certidoes/emissao-de-certidao-de-debitos-cidadao',
    city: '',
    state: 'PA',
    certificate: 'Certidão Negativa de Débito - Natureza não Tributária',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '.resultadoTabela tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: 'SEFAZ-PB - Estadual',
    url: 'URL_DA_SEFAZ_PB_ESTADUAL',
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
    name: 'SEFAZ-PB - Inscritos',
    url: 'URL_DA_SEFAZ_PB_INSCRITOS',
    city: '',
    state: 'PB',
    certificate: 'Certidão Negativa de Débitos - Inscritos',
    type: 'ROBÔ',
    robot: 'SIM',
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
    name: 'SEFAZ-PE - Estadual',
    url: 'URL_DA_SEFAZ_PE_ESTADUAL',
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
    name: 'SEFAZ-PE - Regularidade',
    url: 'URL_DA_SEFAZ_PE_REGULARIDADE',
    city: '',
    state: 'PE',
    certificate: 'Certificado de Regularidade',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpj',
      submitButton: '#btnConsultar',
      tableRows: '#resultado tbody tr',
      certificateNumber: 'td:nth-child(1)',
      issuedDate: 'td:nth-child(2)',
      validUntil: 'td:nth-child(3)',
      certidaoLink: 'a[href*="certificado"]',
    },
  },
  {
    name: 'SEFAZ-PI - Estadual',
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
  {
    name: 'SEFAZ-PI - Dívida Ativa',
    url: 'URL_DA_SEFAZ_PI_DÍVIDA_ATIVA',
    city: '',
    state: 'PI',
    certificate: 'Certidão Negativa de Débitos em Dívida Ativa',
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
    name: 'SEFAZ-PR',
    url: 'URL_DA_SEFAZ_PR',
    city: '',
    state: 'PR',
    certificate: 'Certidão Negativa de Débito - Cadin',
    type: 'MANUAL',
    robot: 'NÃO',
    selectors: {
      // Neste caso, provavelmente o fluxo exige intervenção manual,
      // então os seletores podem ser definidos para auxiliar na extração ou exibição.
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
