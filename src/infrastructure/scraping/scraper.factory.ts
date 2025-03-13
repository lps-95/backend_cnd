import { SCRAPER_CONFIGS } from './configs/orgaos.config';
import type { IScraper } from './scraper.interface';
import { CaixaScraper } from './scrapers/caixa.scraper';
import { ControladoriaScraper } from './scrapers/controladoria.scraper';
import { FomentoParanaScraper } from './scrapers/fomento-parana.scraper';
import { IatScraper } from './scrapers/iat.scraper';
import { IbamaScraper } from './scrapers/ibama.scraper';
import { JusticaFederalRJScraper } from './scrapers/justica-federal-rj.scraper';
import { SecretariaFazendaScraper } from './scrapers/secretaria.scraper';

export class ScraperFactory {
  static getScraper(organ: string): IScraper {
    switch (organ) {
      case 'CAIXA ECONÔMICA FEDERAL':
        return new CaixaScraper();
      case 'CONTROLADORIA GERAL DA UNIÃO':
        return new ControladoriaScraper();
      case 'SECRETARIA DA FAZENDA - PR':
        return new SecretariaFazendaScraper();
      case 'IBAMA':
        return new IbamaScraper();
      case 'JUSTIÇA FEDERAL DO RIO DE JANEIRO':
        return new JusticaFederalRJScraper();
      case 'FOMENTO PARANÁ':
        return new FomentoParanaScraper();
      case 'INSTITUTO AGUÁ E TERRA - IAT': {
        const config = SCRAPER_CONFIGS.find(
          (cfg) => cfg.name === 'INSTITUTO AGUÁ E TERRA - IAT',
        );
        if (!config) throw new Error(`Config not found for ${organ}`);
        return new IatScraper(config.url);
      }
      default:
        throw new Error(`❌ Scraper não implementado para o órgão: ${organ}`);
    }
  }
}
