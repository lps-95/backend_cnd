export interface IScrapingRepository {
  fetchCnd(
    userId: string,
    cnpj: string,
    organ: string,
    certificate: string,
  ): Promise<string>;
}
