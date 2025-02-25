// src/domain/repositories/organ.repository.ts
import { Organ } from '@/domain/entities/organ.entity';

export interface IOrganRepository {
  /**
   * Cria um novo órgão público.
   * @param data Dados para criação do órgão.
   */
  create(data: {
    name: string;
    url: string;
    integrationType: 'API' | 'SCRAPING';
  }): Promise<Organ>;

  /**
   * Busca órgãos públicos com filtros opcionais.
   * @param query Filtros para pesquisa (ex.: nome, estado, cidade).
   */
  findMany(query: {
    name?: string;
    state?: string;
    city?: string;
  }): Promise<Organ[]>;

  /**
   * Busca um órgão público pelo seu ID.
   * @param id O identificador do órgão.
   */
  findById(id: string): Promise<Organ | null>;
}
