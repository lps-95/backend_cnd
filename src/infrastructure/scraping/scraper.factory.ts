import { SCRAPER_CONFIGS } from './configs/orgaos.config';
import type { IScraper } from './scraper.interface';
import { CaixaScraper } from './scrapers/caixa.scraper';
import { ControladoriaScraper } from './scrapers/controladoria.scraper';
import { FomentoParanaScraper } from './scrapers/fomento-parana.scraper';
import { GenericScraper } from './scrapers/generic.scraper';
import { IatScraper } from './scrapers/iat.scraper';
import { IbamaScraper } from './scrapers/ibama.scraper';
import { JusticaFederalRJScraper } from './scrapers/justica-federal-rj.scraper';
import { MpfScraper } from './scrapers/mpf.scraper';
import { RfbScraper } from './scrapers/rfb.scraper';

import { SecretariaFazendaScraper } from './scrapers/secretaria.scraper';

export class ScraperFactory {
  static getScraper(organ: string): IScraper {
    const config = SCRAPER_CONFIGS.find((cfg) => cfg.name === organ);
    if (!config) {
      throw new Error(`❌ Configuração não encontrada para ${organ}`);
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
      default:
        throw new GenericScraper(config);
    }
  }
}
