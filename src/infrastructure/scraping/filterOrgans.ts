// filterOrgaos.js
const fs = require('fs');
const path = require('path');

// Cole aqui seu JSON de órgãos (ou leia de um arquivo)
const orgaos = [
  {
    "name": "1º OFÍCIO DISTRIBUIDOR DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Estadual de Distribuição de Ações Cíveis 2º Grau",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "1º OFÍCIO DISTRIBUIDOR DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Estadual Distribuição de Ações Cíveis 1º Grau",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "1º OFÍCIO DISTRIBUIDOR DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Nada Consta - Falência e Recuperação Judicial",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "2º OFÍCIO DE REGISTRO DE INTERDIÇÕES E TUTELA - RJ",
    "city": "",
    "state": "RJ",
    "certificate": "Certidão de Interdição e Tutela",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "3º OFÍCIO DE REGISTRO DE DISTRIBUIÇÃO DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Estadual de Distribuição de Ações Cíveis 2º Grau",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "3º OFÍCIO DE REGISTRO DE DISTRIBUIÇÃO DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Estadual Distribuição de Ações Cíveis 1º Grau",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "3º OFÍCIO DE REGISTRO DE DISTRIBUIÇÃO DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Nada Consta - Falência e Recuperação Judicial",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "9º OFÍCIO DO REGISTRO DE DISTRIBUIÇÃO - RJ",
    "city": "",
    "state": "RJ",
    "certificate": "Certidão Fiscal e Fazendária",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "CAIXA ECONÔMICA FEDERAL",
    "city": "",
    "state": "",
    "certificate": "Certidão de Regularidade do Empregador - FGTS",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "CARTÓRIO DISTRIBUIDOR E ANEXOS DA COMARCA DE LONDRINA",
    "city": "Londrina",
    "state": "PR",
    "certificate": "Certidão de Protesto",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "CONTROLADORIA GERAL DA UNIÃO",
    "city": "",
    "state": "",
    "certificate": "Certidão Negativa Correcional",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "FOMENTO PARANÁ",
    "city": "",
    "state": "PR",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "IBAMA",
    "city": "",
    "state": "",
    "certificate": "Certidão Negativa De Débito",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "IBAMA",
    "city": "",
    "state": "",
    "certificate": "Certidão Negativa de Embargo",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "IBAMA",
    "city": "",
    "state": "",
    "certificate": "Certificado de Regularidade",
    "type": "ROBÔ",
    "robot": "SIM"
  },
  {
    "name": "INSTITUTO AGUÁ E TERRA - IAT",
    "city": "",
    "state": "PR",
    "certificate": "Certidão Negativa de Débitos Ambientais",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "INSTITUTO DE PESOS E MEDIDAS DE SÃO PAULO - IPEM",
    "city": "",
    "state": "SP",
    "certificate": "Certidão Negativa De Débito",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUCEG",
    "city": "",
    "state": "GO",
    "certificate": "Certidão Simplificada",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUCEMG",
    "city": "",
    "state": "MG",
    "certificate": "Certidão Simplificada",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUCEPAR",
    "city": "",
    "state": "PR",
    "certificate": "Certidão Simplificada",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUCESC",
    "city": "",
    "state": "SC",
    "certificate": "Certidão Simplificada",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUCESP",
    "city": "",
    "state": "SP",
    "certificate": "Certidão Simplificada",
    "type": "ROBÔ",
    "robot": "SIM"
  },
  {
    "name": "JUNTA COMERCIAL DE PERNAMBUCO",
    "city": "",
    "state": "PE",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUNTA COMERCIAL DO ESPÍRITO SANTO",
    "city": "",
    "state": "ES",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUNTA COMERCIAL DO PARANÁ",
    "city": "",
    "state": "PR",
    "certificate": "Certidão Simplificada",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUNTA COMERCIAL DO RIO DE JANEIRO",
    "city": "",
    "state": "RJ",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "JUSTIÇA FEDERAL DO ESTADO DO RIO DE JANEIRO",
    "city": "",
    "state": "RJ",
    "certificate": "Certidão Nada Consta - Cível",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "JUSTIÇA FEDERAL DO ESTADO DO RIO DE JANEIRO",
    "city": "",
    "state": "RJ",
    "certificate": "Certidão Nada Consta - Criminal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "MINISTÉRIO PÚBLICO FEDERAL",
    "city": "",
    "state": "",
    "certificate": "Certidão Negativa de Feitos",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE ARACAJU",
    "city": "Aracaju",
    "state": "SE",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE ARACAJU",
    "city": "Aracaju",
    "state": "SE",
    "certificate": "Certidão Positiva",
    "type": "BPO",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE ARACAJU",
    "city": "Aracaju",
    "state": "SE",
    "certificate": "Certidão Positiva - Imobiliária",
    "type": "BPO",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE BELÉM",
    "city": "Belém",
    "state": "PA",
    "certificate": "Certidão Conjunta - Negativa ou Positiva com Efeito de Negativa",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE BELÉM",
    "city": "Belém",
    "state": "PA",
    "certificate": "Certificado de Regularidade",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE BELO HORIZONTE",
    "city": "Belo Horizonte",
    "state": "MG",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE BOA VISTA - RR",
    "city": "Boa Vista",
    "state": "RR",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE CAMPO GRANDE - MS",
    "city": "Campo Grande",
    "state": "MS",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE CUIABÁ",
    "city": "Cuiabá",
    "state": "MT",
    "certificate": "Certidão Negativa de Débito - Imobiliário",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE CURITIBA",
    "city": "Curitiba",
    "state": "PR",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE FLORIANÓPOLIS",
    "city": "Florianópolis",
    "state": "SC",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE FORTALEZA",
    "city": "Fortaleza",
    "state": "CE",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE GOIÂNIA",
    "city": "Goiânia",
    "state": "GO",
    "certificate": "Certidão de Regularidade Fiscal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE JOÃO PESSOA",
    "city": "João Pessoa",
    "state": "PB",
    "certificate": "Certidão Negativa de Débito - Imobiliário",
    "type": "BPO",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE LONDRINA",
    "city": "Londrina",
    "state": "PR",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE MACAPÁ",
    "city": "Macapá",
    "state": "AP",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE MACEIÓ",
    "city": "Maceió",
    "state": "AL",
    "certificate": "Certidão Negativa de Débito - Imobiliário",
    "type": "BPO",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE MANAUS",
    "city": "Manaus",
    "state": "AM",
    "certificate": "Certidão Negativa de Débito - Imobiliário",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE MANAUS",
    "city": "Manaus",
    "state": "AM",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE MARINGÁ",
    "city": "Maringá",
    "state": "PR",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE NATAL",
    "city": "Natal",
    "state": "RN",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE PALMAS -TO",
    "city": "Palmas",
    "state": "TO",
    "certificate": "Certidão Negativa de Débito - Imobiliário",
    "type": "BPO",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE PORTO ALEGRE",
    "city": "Porto Alegre",
    "state": "RS",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE PORTO VELHO",
    "city": "Porto Velho",
    "state": "RO",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE PRESIDENTE PRUDENTE",
    "city": "Presidente Prudente",
    "state": "SP",
    "certificate": "Certidão Negativa de Débito - Imobiliário",
    "type": "BPO",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE RECIFE",
    "city": "Recife",
    "state": "PE",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE RIO BRANCO",
    "city": "Rio Branco",
    "state": "AC",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SALVADOR",
    "city": "Salvador",
    "state": "BA",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SANTANA - AP",
    "city": "Santana",
    "state": "AP",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SÃO JOSÉ DO RIO PRETO",
    "city": "São José do Rio Preto",
    "state": "SP",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SÃO JOSÉ DOS CAMPOS",
    "city": "São José dos Campos",
    "state": "SP",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SÃO LUÍS",
    "city": "São Luís",
    "state": "MA",
    "certificate": "Certidão Positiva com Efeito de Negativa",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SÃO PAULO",
    "city": "São Paulo",
    "state": "SP",
    "certificate": "CADASTRO INFORMATIVO MUNICIPAL - CADIN",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE SÃO PAULO",
    "city": "São Paulo",
    "state": "SP",
    "certificate": "Certidão de Rol Nominal",
    "type": "ROBÔ",
    "robot": "SIM"
  },
  {
    "name": "PREFEITURA DE TERESINA",
    "city": "Teresina",
    "state": "PI",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE VILA VELHA",
    "city": "Vila Velha",
    "state": "ES",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DE VITÓRIA",
    "city": "Vitória",
    "state": "ES",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DO RIO DE JANEIRO",
    "city": "Rio de Janeiro",
    "state": "RJ",
    "certificate": "Certidão de Situação Fiscal e Enfitêutica do Imóvel",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA DO RIO DE JANEIRO",
    "city": "Rio de Janeiro",
    "state": "RJ",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PREFEITURA RESERVA",
    "city": "Reserva",
    "state": "PR",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "PROCON - SP",
    "city": "",
    "state": "SP",
    "certificate": "Certidão Negativa De Débito",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "PROCURADORIA GERAL DO ESTADO DE SÃO PAULO",
    "city": "",
    "state": "SP",
    "certificate": "Certidão Negativa de Débitos em Dívida Ativa",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PROCURADORIA GERAL DO ESTADO DO CEARÁ",
    "city": "",
    "state": "CE",
    "certificate": "Certidão Negativa de Débitos em Dívida Ativa",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PROCURADORIA GERAL DO ESTADO DO RIO DE JANEIRO",
    "city": "",
    "state": "RJ",
    "certificate": "Certidão Negativa de Débitos em Dívida Ativa",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "PROCURADORIA GERAL DO MUNICIPIO DO RIO DE JANEIRO",
    "city": "Rio de Janeiro",
    "state": "RJ",
    "certificate": "Certidão Negativa De Débito - Municipal",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "RECEITA FEDERAL",
    "city": "",
    "state": "",
    "certificate": "Certidão de Débitos Relativos a Créditos Tributários Federais e à Dívida Ativa da União",
    "type": "ROBÔ",
    "robot": "NÃO"
  },
  {
    "name": "RECEITA FEDERAL",
    "city": "",
    "state": "",
    "certificate": "Certidão de Débitos Relativos a Tributos Federais e à Dívida Ativa da União de Imóvel Rural",
    "type": "MANUAL",
    "robot": "NÃO"
  },
  {
    "name": "SECRETARIA DE RELAÇÕES DO TRABALHO - SRT",
    "city": "",
    "state": "",
    "certificate": "Registro de Empresa de Trabalho Temporário",
    "type": "ROBÔ",
    "robot": "NÃO"
  }
];

// Funções para identificar os critérios
function isFederal(orgao) {
  const name = orgao.name.toLowerCase();
  return (
    name.includes('federal') ||
    name.includes('ministério público federal') ||
    name.includes('controladoria geral da união') ||
    name.includes('receita federal') ||
    name.includes('secretaria de relações do trabalho')
  );
}

function isCuritiba(orgao) {
  return orgao.city && orgao.city.toLowerCase() === 'curitiba';
}

function isEstadual(orgao) {
  const name = orgao.name.toLowerCase();
  // Exemplo: considerar órgãos que possuem "sefaz" ou "procuradoria geral do estado"
  return (
    name.includes('sefaz-') ||
    name.includes('procuradoria geral do estado') ||
    name.includes('fomento paraná') ||
    name.includes('instituto aguá e terra')
  );
}

function filtrarOrgaos(orgaos) {
  const federais = orgaos.filter(isFederal);
  const curitiba = orgaos.filter(isCuritiba);

  // Junta federais e curitiba removendo duplicatas (usando name e certificate)
  let resultado = [...federais, ...curitiba].filter((item, index, self) =>
    index === self.findIndex(o => o.name === item.name && o.certificate === item.certificate)
  );

  // Se faltarem itens, adiciona os estaduais que ainda não estão na lista
  if (resultado.length < 40) {
    const estaduais = orgaos.filter(isEstadual);
    for (const est of estaduais) {
      if (!resultado.some(o => o.name === est.name && o.certificate === est.certificate)) {
        resultado.push(est);
        if (resultado.length >= 40) break;
      }
    }
  }

  // Se ainda faltar, preenche com o restante da lista original sem duplicatas
  if (resultado.length < 40) {
    for (const org of orgaos) {
      if (!resultado.some(o => o.name === org.name && o.certificate === org.certificate)) {
        resultado.push(org);
        if (resultado.length >= 40) break;
      }
    }
  }
  return resultado.slice(0, 40);
}

const listaFinal = filtrarOrgaos(orgaos);
console.log(JSON.stringify(listaFinal, null, 2));

// Opcional: Salva o resultado em um arquivo
const outputPath = path.join(__dirname, 'filtered_orgaos.json');
fs.writeFileSync(outputPath, JSON.stringify(listaFinal, null, 2));
console.log(`Lista filtrada com ${listaFinal.length} órgãos gravada em: ${outputPath}`);
