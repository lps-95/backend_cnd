import { SCRAPER_CONFIGS } from './configs/orgaos.config';
import type { IScraper } from './scraper.interface';
import { CaixaScraper } from './scrapers/caixa.scraper';
import { ControladoriaScraper } from './scrapers/controladoria.scraper';
import { FomentoParanaScraper } from './scrapers/fomento-parana.scraper';
import { IatScraper } from './scrapers/iat.scraper';
import { IbamaScraper } from './scrapers/ibama.scraper';
import { JusticaFederalRJScraper } from './scrapers/justica-federal-rj.scraper';
import { MpfScraper } from './scrapers/mpf.scraper';
import { RfbScraper } from './scrapers/rfb.scraper';

import { IbamaCRScraper } from './scrapers/ibama-cr.scraper';
import { PrefeituraManausScraper } from './scrapers/pf-manaus.scraper';
import { PgmRioScraper } from './scrapers/pgm-rio.scraper';
import { PrefeituraCuritibaScraper } from './scrapers/prefeitura-cwb.scraper';
import { SecretariaFazendaScraper } from './scrapers/secretaria.scraper';
import { SefazAmScraper } from './scrapers/sefaz-am.scraper';
import { SefazBaScraper } from './scrapers/sefaz-ba.scraper';
import { SefazDfScraper } from './scrapers/sefaz-df.scraper';
import { SefazEsScraper } from './scrapers/sefaz-es.scraper';
import { SefazMgScraper } from './scrapers/sefaz-mg.scraper';
import { SefazRjScraper } from './scrapers/sefaz-rj.scraper';
import { TcePrScraper } from './scrapers/tce-pr.scraper';
import { TCUInidoneosScraper } from './scrapers/tcu-inidoneo.scraper';
import { TcuContas } from './scrapers/tcu.scraper';
import { Trt9TrabalhistaScraper } from './scrapers/trt9-trabalhista.scraper';
import { TstScraper } from './scrapers/tst.scraper';
import { SefazPaEstadualScraper } from './scrapers/sefaz-pa-estadual.scraper';
import { SefazPbEstadualScraper } from './scrapers/sefaz-pb-estadual.scraper';
import { SefazPeEstadualScraper } from './scrapers/sefaz-pe-estadual.scraper';
import { SefazPiDividaAtivaScraper } from './scrapers/sefaz-pi-divida-ativa.scraper';
import { SefazPiEstadualScraper } from './scrapers/sefaz-pi-estadual.scraper';
import { SefazPrScraper } from './scrapers/sefaz-pr-scraper';
import { SefazPeRegularidadeScraper } from './scrapers/sefaz-pe-regularidades.scraper';

export class ScraperFactory {
  static getScraper(organ: string): IScraper {
    let config = SCRAPER_CONFIGS.find(
      (cfg) => cfg.name.toLowerCase() === organ.toLowerCase(),
    );
    if (!config) {
      throw new Error(`❌ Config not found for ${organ}`);
    }
    switch (organ) {
      case 'CAIXA ECONÔMICA FEDERAL':
        return new CaixaScraper(config.url);
      case 'CONTROLADORIA GERAL DA UNIÃO':
        return new ControladoriaScraper(config.url);
      case 'SECRETARIA DA FAZENDA - PR':
        return new SecretariaFazendaScraper(config.url);
      case 'IBAMA':
        return new IbamaScraper(config.url);
      case 'JUSTIÇA FEDERAL DO RIO DE JANEIRO':
        return new JusticaFederalRJScraper(config.url);
      case 'FOMENTO PARANÁ':
        return new FomentoParanaScraper(config.url);
      case 'INSTITUTO AGUÁ E TERRA - IAT':
        return new IatScraper(config.url);
      case 'MINISTÉRIO PÚBLICO FEDERAL':
        return new MpfScraper(config.url);
      case 'RECEITA FEDERAL':
        return new RfbScraper(config.url);
      case 'SEFAZ-MG':
        return new SefazMgScraper(config.url);
      case 'SEFAZ-RJ':
        return new SefazRjScraper(config.url);
      case 'SEFAZ-DF':
        return new SefazDfScraper(config.url);
      case 'SEFAZ-BA':
        return new SefazBaScraper(config.url);
      case 'SEFAZ-ES':
        return new SefazEsScraper(config.url);
      case 'PREFEITURA DE CURITIBA':
        return new PrefeituraCuritibaScraper(config.url);
      case 'TRIBUNAL DE CONTAS DA UNIÃO (TCU)':
        return new TcuContas(config.url);
      case 'TRIBUNAL DE CONTAS DA UNIÃO (TCU) - CERTIDÃO NEGATIVA DE LICITANTES INIDÔNEOS':
        return new TCUInidoneosScraper(config.url);
      case 'TRIBUNAL DE CONTAS DO ESTADO DO PARANÁ':
        return new TcePrScraper(config.url);
      case 'TRIBUNAL REGIONAL DO TRABALHO DA 9ª REGIÃO - PR':
        return new Trt9TrabalhistaScraper(config.url);
      case 'TRIBUNAL SUPERIOR DO TRABALHO':
        return new TstScraper(config.url);
      case 'SEFAZ-AM':
        return new SefazAmScraper(config.url);
      case 'PROCURADORIA GERAL DO MUNICIPIO DO RIO DE JANEIRO':
        return new PgmRioScraper(config.url);
      case 'IBAMA - CR':
        return new IbamaCRScraper(config.url);
      case 'PREFEITURA DE MANAUS':
        return new PrefeituraManausScraper(config.url);
        case 'SEFAZ-PA - Estadual':
          return new SefazPaEstadualScraper(config.url);
        case 'SEFAZ-PB - Estadual':
          return new SefazPbEstadualScraper(config.url);
        case 'SEFAZ-PE - Estadual':
          return new SefazPeEstadualScraper(config.url);
        case 'SEFAZ-PE - Regularidade':
          return new SefazPeRegularidadeScraper(config.url);
        case 'SEFAZ-PI - Estadual':
          return new SefazPiEstadualScraper(config.url);
        case 'SEFAZ-PI - Dívida Ativa':
          return new SefazPiDividaAtivaScraper(config.url);
        case 'SEFAZ-PR':
          return new SefazPrScraper(config.url);

      default:
        throw new Error(`❌ Scraper not implemented for organ: ${organ}`);
    }
  }
}
