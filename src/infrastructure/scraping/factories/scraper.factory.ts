import { SCRAPER_CONFIGS, ScraperConfig } from '../configs/orgaos.config';
import type { IScraper } from '../interfaces/scraper.interface';

// Importação dos scrapers
import { CaixaScraper } from '../scrapers/caixa.scraper';
import { ControladoriaScraper } from '../scrapers/controladoria.scraper';
import { FomentoParanaScraper } from '../scrapers/fomento-parana.scraper';
import { IatScraper } from '../scrapers/iat.scraper';
import { IbamaCRScraper } from '../scrapers/ibama-cr.scraper';
import { IbamaScraper } from '../scrapers/ibama.scraper';
import { JusticaFederalRJScraper } from '../scrapers/justica-federal-rj.scraper';
import { MpfScraper } from '../scrapers/mpf.scraper';
import { PrefeituraManausScraper } from '../scrapers/pf-manaus.scraper';
import { PgmRioScraper } from '../scrapers/pgm-rio.scraper';
import { PrefeituraCuritibaScraper } from '../scrapers/prefeitura-cwb.scraper';
import { RfbScraper } from '../scrapers/rfb.scraper';
import { SecretariaFazendaScraper } from '../scrapers/secretaria.scraper';
import { SefazAmScraper } from '../scrapers/sefaz-am.scraper';
import { SefazBaScraper } from '../scrapers/sefaz-ba.scraper';
import { SefazDfScraper } from '../scrapers/sefaz-df.scraper';
import { SefazEsScraper } from '../scrapers/sefaz-es.scraper';
import { SefazMgScraper } from '../scrapers/sefaz-mg.scraper';
import { SefazPaEstadualScraper } from '../scrapers/sefaz-pa-estadual.scraper';
import { SefazPbEstadualScraper } from '../scrapers/sefaz-pb-estadual.scraper';
import { SefazPeEstadualScraper } from '../scrapers/sefaz-pe-estadual.scraper';
import { SefazPeRegularidadeScraper } from '../scrapers/sefaz-pe-regularidades.scraper';
import { SefazPiEstadualScraper } from '../scrapers/sefaz-pi-estadual.scraper';
import { SefazPrDividaAtivaScraper } from '../scrapers/sefaz-pr-divida-ativa.scraper';
import { SefazRjScraper } from '../scrapers/sefaz-rj.scraper';
import { SefazRnScraper } from '../scrapers/sefaz-rn-scraper';
import { TcePrScraper } from '../scrapers/tce-pr.scraper';
import { TCUInidoneosScraper } from '../scrapers/tcu-inidoneo.scraper';
import { TcuContas } from '../scrapers/tcu.scraper';

import { JwtService } from '@nestjs/jwt';
import { PrefeituraBhScraper } from '../scrapers/prefeitura-bh.scraper';
import { SefazPrEstadualScraper } from '../scrapers/sefaz-pr-estadual.scraper';
import { SefinRoScraper } from '../scrapers/sefaz-ro-scraper';
import { SefazRrScraper } from '../scrapers/sefaz-rr.scraper';
import { SefazRsScraper } from '../scrapers/sefaz-rs-estadual.scraper';
import { SefazSeScraper } from '../scrapers/sefaz-se-scraper';
import { SefazSpDebitosScraper } from '../scrapers/sefaz-sp-debitos.scraper';
import { SefazSpScraper } from '../scrapers/sefaz-sp.scraper';
import { TceSpScraper } from '../scrapers/tce-sp.scraper';
import { Trt9TrabalhistaScraper } from '../scrapers/trt9-trabalhista.scraper';
import { TstScraper } from '../scrapers/tst.scraper';

// Mapeamento correto dos scrapers
const SCRAPER_MAP: Record<
  string,
  new (config: ScraperConfig, jwtService?: JwtService) => IScraper
> = {
  'CAIXA ECONÔMICA FEDERAL': CaixaScraper,
  'CONTROLADORIA GERAL DA UNIÃO': ControladoriaScraper,
  'FOMENTO PARANÁ': FomentoParanaScraper,
  'INSTITUTO AMBIENTAL DO PARANÁ (IAT)': IatScraper,
  IBAMA: IbamaScraper,
  'IBAMA - CR': IbamaCRScraper,
  'JUSTIÇA FEDERAL - RJ': JusticaFederalRJScraper,
  'MINISTÉRIO PÚBLICO FEDERAL': MpfScraper,
  'PREFEITURA DE MANAUS': PrefeituraManausScraper,
  'PREFEITURA DE BH': PrefeituraBhScraper,
  'PROCURADORIA GERAL DO MUNICÍPIO DO RIO DE JANEIRO': PgmRioScraper,
  'PREFEITURA DE CURITIBA': PrefeituraCuritibaScraper,
  'RECEITA FEDERAL': RfbScraper,
  'SECRETARIA DA FAZENDA': SecretariaFazendaScraper,
  'SEFAZ-AM': SefazAmScraper,
  'SEFAZ-BA': SefazBaScraper,
  'SEFAZ-DF': SefazDfScraper,
  'SEFAZ-ES': SefazEsScraper,
  'SEFAZ-MG': SefazMgScraper,
  'SEFAZ-PA - ESTADUAL': SefazPaEstadualScraper,
  'SEFAZ-PB - ESTADUAL': SefazPbEstadualScraper,
  'SEFAZ-PE - ESTADUAL': SefazPeEstadualScraper,
  'SEFAZ-PE - REGULARIDADES': SefazPeRegularidadeScraper,
  'SEFAZ-PI - ESTADUAL': SefazPiEstadualScraper,
  'SEFAZ-PR - DÍVIDA ATIVA': SefazPrDividaAtivaScraper,
  'SEFAZ-PR - CERTIDÃO NEGATIVA - ESTADUAL': SefazPrEstadualScraper,
  'SEFAZ-RN - CERTIDÃO NEGATIVA - ESTADUAL': SefazRnScraper,
  'SEFAZ-RO - CERTIDÃO NEGATIVA - ESTADUAL': SefinRoScraper,
  'SEFAZ-RR - CERTIDÃO NEGATIVA - ESTADUAL': SefazRrScraper,
  'SEFAZ-RS - CERTIDÃO NEGATIVA - ESTADUAL': SefazRsScraper,
  'SEFAZ-SE - CERTIDÃO NEGATIVA - ESTADUAL': SefazSeScraper,
  'SEFAZ-SP - CERTIDÃO NEGATIVA - ESTADUAL': SefazSpScraper,
  'SEFAZ-SP - CERTIDÃO DEBITOS - ESTADUAL': SefazSpDebitosScraper,
  'SEFAZ-RJ': SefazRjScraper,
  'TCE-PR': TcePrScraper,
  'TRIBUNAL DE CONTAS DA UNIÃO (TCU) - INIDONEO': TCUInidoneosScraper,
  'TRIBUNAL DE CONTAS DA UNIÃO (TCU)': TcuContas,
  'TRIBUNAL SUPERIOR DO TRABALHO': TstScraper,
  'TRIBUNAL REGIONAL DO TRABALHO DA 9ª REGIÃO - PR': Trt9TrabalhistaScraper,
  'TCE-SP - TRIBUNAL DE CONTAS': TceSpScraper,
};

export class ScraperFactory {
  static getScraper(organ: string): IScraper {
    const normalizedOrgan = organ.toUpperCase().trim();

    console.log(`🔍 Buscando configuração para: "${normalizedOrgan}"`);

    // Busca a configuração no array
    const config = SCRAPER_CONFIGS.find(
      (cfg) => cfg.name.toUpperCase().trim() === normalizedOrgan,
    );

    if (!config) {
      throw new Error(
        `❌ Configuração não encontrada para: ${normalizedOrgan}`,
      );
    }

    // Obtém a classe do scraper correspondente
    const ScraperClass = SCRAPER_MAP[normalizedOrgan];

    if (!ScraperClass) {
      throw new Error(`❌ Scraper não implementado para: ${normalizedOrgan}`);
    }

    return new ScraperClass(config);
  }
}
