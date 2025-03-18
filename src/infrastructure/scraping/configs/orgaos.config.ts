import { Orgao } from '@/application/organ/dtos/organ.enum';

export interface ScraperConfig {
  name: Orgao;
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
    name: Orgao.CAIXA_ECONOMICA_FEDERAL,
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
    name: Orgao.CONTROLADORIA_GERAL_DA_UNIAO,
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
    name: Orgao.FOMENTO_PARANA,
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
    name: Orgao.IBAMA,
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
    name: Orgao.SEFAZ_BA,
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
    name: Orgao.SEFAZ_DF,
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
    name: Orgao.INSTITUTO_AMBIENTAL_DO_PARANA,
    url: 'https://celepar7.pr.gov.br/cniap/requer.asp',
    city: '',
    state: 'SP',
    certificate: 'Certidão Negativa de Débitos Ambientais',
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
    name: Orgao.SECRETARIA_FAZENDA,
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
    name: Orgao.SEFAZ_RJ,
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
    name: Orgao.SEFAZ_ES,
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
    name: Orgao.PREFEITURA_CURITIBA,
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
    name: Orgao.RECEITA_FEDERAL,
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
    name: Orgao.TCU,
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
    name: Orgao.TCU_INIDONEOS,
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
    name: Orgao.TRT9_PR,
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
    name: Orgao.TST,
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
    name: Orgao.SEFAZ_AM,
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
    name: Orgao.PROCURADORIA_RIO,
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
    name: Orgao.IBAMA_CR,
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
    name: Orgao.PREFEITURA_MANAUS,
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
  {
    name: Orgao.SEFAZ_PA_ESTADUAL,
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
    name: Orgao.SEFAZ_PB_ESTADUAL,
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
    name: Orgao.SEFAZ_PE_ESTADUAL,
    url: 'https://efisco.sefaz.pe.gov.br/sfi_trb_gpf/PREmitirCertidaoNegativaNarrativaDebitoFiscal',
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
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.SEFAZ_PE_REGULARIDADES,
    url: 'https://efisco.sefaz.pe.gov.br/sfi_trb_gcc/PREmitirCertidaoRegularidadeFiscal',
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
    name: Orgao.SEFAZ_PI_ESTADUAL,
    url: 'https://webas.sefaz.pi.gov.br/sefazautoatendimento/',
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
    name: Orgao.SEFAZ_PR_DIVIDA_ATIVA,
    url: 'http://www.cdw.fazenda.pr.gov.br/cdw/emissao/certidaoAutomatica',
    city: 'CURITIBA',
    state: 'PR',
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
    name: Orgao.SEFAZ_PR_ESTADUAL,
    url: 'http://www.cdw.fazenda.pr.gov.br/cdw/emissao/certidaoAutomatica',
    city: 'CURITIBA',
    state: 'PR',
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
    name: Orgao.SEFAZ_RN_ESTADUAL,
    url: 'https://uvt.sefaz.rn.gov.br/#/services/certidao-negativa/emitir',
    city: '',
    state: 'RN',
    certificate: 'Certidão Negativa de Débito',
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
  {
    name: Orgao.SEFAZ_RO_ESTADUAL,
    url: 'https://portalcontribuinte.sefin.ro.gov.br/Publico/certidaoNegativa.jsp',
    city: '',
    state: 'RN',
    certificate: 'Certidão Negativa de Débito',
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
  {
    name: Orgao.JUSTICA_FEDERAL_RJ,
    url: 'https://certidoes.trf2.jus.br/certidoes/#/principal/solicitar', // URL exemplo
    city: 'Rio de Janeiro',
    state: 'RJ',
    certificate: 'Certidão Negativa de Débitos da Justiça Federal - RJ',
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
    name: Orgao.MINISTERIO_PUBLICO_FEDERAL,
    url: 'https://aplicativos.mpf.mp.br/ouvidoria/app/cidadao/certidao', // URL exemplo
    city: '',
    state: '',
    certificate: 'Certidão Negativa de Débitos do Ministério Público Federal',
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
    name: Orgao.SEFAZ_MG,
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
    name: Orgao.TCE_PR,
    url: 'https://crcap.tce.pr.gov.br/ConsultarImpedidos.aspx', // URL exemplo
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
    name: Orgao.SEFAZ_RR_ESTADUAL,
    url: 'https://portalweb.sefaz.rr.gov.br/cnd/servlet/wp_siate_emitircndcentralservicopublica', // URL de exemplo
    city: '',
    state: 'RR',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#btnEmitir',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: 'input[name="captcha"]',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.SEFAZ_RS_ESTADUAL,
    url: 'https://www.sefaz.rs.gov.br/sat/CertidaoSitFiscalSolic.aspx',
    city: '',
    state: 'RS',
    certificate: [
      'Certidão Negativa De Débito - Estadual',
      'Certidão Positiva com Efeito de Negativa',
    ],
    type: 'ROBÔ',
    robot: 'SIM',
    selectors: {
      cnpjInput: '#cnpjField',
      submitButton: '#btnSubmit',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: '#captchaText',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.SEFAZ_SP_ESTADUAL,
    url: 'https://www.cadesp.fazenda.sp.gov.br/(S(2sppwg02rn4cx4wls3zgtpgr))/Pages/Cadastro/Consultas/ConsultaPublica/ConsultaPublica.aspx', // URL de exemplo
    city: 'São Paulo',
    state: 'SP',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#emitirCertidao',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: '#captcha',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.SEFAZ_SP_DEBITO_ESTADUAL,
    url: 'https://www.dividaativa.pge.sp.gov.br/sc/pages/consultas/consultarDebito.jsf', // URL de exemplo
    city: 'São Paulo',
    state: 'SP',
    certificate: 'CertidãoDebítos Não Inscritos',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#emitirCertidao',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: '#captcha',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.SEFAZ_SE_ESTADUAL,
    url: 'https://www.sefaz.se.gov.br/SitePages/emissao_certidao_negativa.aspx', // URL de exemplo
    city: '',
    state: 'SE',
    certificate: 'Certidão Negativa De Débito - Estadual',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#btnEmitir',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: 'input[name="captcha"]',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.TCE_SP,
    url: 'https://www.tce.sp.gov.br/pesquisa-relacao-apenados',
    city: '',
    state: 'SP',
    certificate: 'Certidão de Apenados de Impedimentos de Contrato/Licitação',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#btnEmitir',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: 'input[name="captcha"]',
      certidaoLink: 'a[href*="certidao"]',
    },
  },
  {
    name: Orgao.PREFEITURA_BH,
    url: 'https://cnd.pbh.gov.br/CNDOnline/',
    city: '',
    state: 'BH',
    certificate: 'Certidão Negativa De Débito - Municipal',
    type: 'ROBÔ',
    robot: 'NÃO',
    selectors: {
      cnpjInput: '#cnpjInput',
      submitButton: '#btnEmitir',
      captcha: 'img[src^="data:image/png;base64,"]',
      captchaInput: 'input[name="captcha"]',
      certidaoLink: 'a[href*="certidao"]',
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
