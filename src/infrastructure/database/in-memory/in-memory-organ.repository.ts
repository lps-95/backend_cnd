// src/tests/repositories/in-memory/in-memory-organ.repository.ts
import { Organ } from '@/domain/entities/organ.entity';
import { IOrganRepository } from '@/domain/repositories/organ.repository';
import { randomUUID } from 'node:crypto';

// Definindo o tipo para os registros brutos armazenados em memória
type InMemoryOrgan = {
  id: string;
  name: string;
  url: string;
  integrationType: 'API' | 'SCRAPING';
  createdAt: Date;
  updatedAt: Date;
};

export class InMemoryOrganRepository implements IOrganRepository {
  private organs: InMemoryOrgan[] = [];

  async create(data: {
    name: string;
    url: string;
    integrationType: 'API' | 'SCRAPING';
  }): Promise<Organ> {
    // Simulamos uma operação assíncrona
    await Promise.resolve();

    const organ: InMemoryOrgan = {
      id: randomUUID(),
      name: data.name,
      url: data.url,
      integrationType: data.integrationType,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.organs.push(organ);
    return this.mapToEntity(organ);
  }

  async findMany(query: {
    name?: string;
    state?: string;
    city?: string;
  }): Promise<Organ[]> {
    await Promise.resolve();

    let results = this.organs;
    if (query.name) {
      results = results.filter((o) =>
        o.name.toLowerCase().includes(query.name!.toLowerCase()),
      );
    }
    // Você pode estender a filtragem para state e city conforme necessário.
    return results.map((o) => this.mapToEntity(o));
  }

  async findById(id: string): Promise<Organ | null> {
    await Promise.resolve();
    const organ = this.organs.find((o) => o.id === id);
    return organ ? this.mapToEntity(organ) : null;
  }

  private mapToEntity(raw: InMemoryOrgan): Organ {
    // Supondo que a entidade Organ possua um método de fábrica "create" que recebe:
    // (id: string, name: string, url: string, integrationType: 'API' | 'SCRAPING', createdAt: Date, updatedAt: Date)
    return Organ.create(
      raw.id,
      raw.name,
      raw.url,
      raw.integrationType,
      raw.createdAt,
      raw.updatedAt,
    );
  }
}
