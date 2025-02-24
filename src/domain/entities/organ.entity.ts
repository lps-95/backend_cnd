import { randomUUID } from 'node:crypto';

export class Organ {
  public readonly id: string;
  public readonly name: string;
  public readonly url: string;
  public readonly integrationType: 'API' | 'SCRAPING';
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(
    id: string,
    name: string,
    url: string,
    integrationType: 'API' | 'SCRAPING',
    createdAt: Date,
    updatedAt: Date,
  ) {
    this.id = id || randomUUID();
    this.name = name;
    this.url = url;
    this.integrationType = integrationType;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    id: string,
    name: string,
    url: string,
    integrationType: 'API' | 'SCRAPING',
    createdAt: Date,
    updatedAt: Date,
  ): Organ {
    return new Organ(id, name, url, integrationType, createdAt, updatedAt);
  }
}
