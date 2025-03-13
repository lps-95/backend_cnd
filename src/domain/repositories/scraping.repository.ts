export interface IScrapingRepository {
  fetchCnd(cnpj: string, organ: string, certificate: string): Promise<string>;
}
