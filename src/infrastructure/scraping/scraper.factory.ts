import type { IScraper } from './scraper.interface';
import { CaixaScraper } from './scrapers/caixa.scraper';
import { ControladoriaScraper } from './scrapers/controladoria.scraper';
import { FomentoParanaScraper } from './scrapers/fomento-parana.scraper';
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
      default:
        throw new Error(`❌ Scraper não implementado para o órgão: ${organ}`);
    }
  }
}
