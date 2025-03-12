export interface IScrapingRepository {
  fetchCnd(cnpj: string, organ: string): Promise<string>;
}

