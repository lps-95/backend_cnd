export class Organ {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly url: string,
    public readonly integrationType: 'API' | 'SCRAPING',
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly city?: string | null,
    public readonly state?: string | null,
    public readonly certificate?: string | null,
    public readonly type?: string | null,
    public readonly robot?: boolean | null,
  ) {}

  static create(
    id: string,
    name: string,
    url: string,
    integrationType: 'API' | 'SCRAPING',
    createdAt: Date,
    updatedAt: Date,
    city?: string | null,
    state?: string | null,
    certificate?: string | null,
    type?: string | null,
    robot?: boolean | null,
  ): Organ {
    return new Organ(
      id,
      name,
      url,
      integrationType,
      createdAt,
      updatedAt,
      city,
      state,
      certificate,
      type,
      robot,
    );
  }
}
