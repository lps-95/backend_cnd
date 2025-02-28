// src/domain/entities/organ.entity.ts
export class Organ {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly url: string,
    public readonly integrationType: 'API' | 'SCRAPING',
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly state?: string, // Novo campo
    public readonly city?: string, // Novo campo
  ) {}

  static create(
    id: string,
    name: string,
    url: string,
    integrationType: 'API' | 'SCRAPING',
    createdAt: Date,
    updatedAt: Date,
    state?: string,
    city?: string,
  ): Organ {
    return new Organ(
      id,
      name,
      url,
      integrationType,
      createdAt,
      updatedAt,
      state,
      city,
    );
  }
}
