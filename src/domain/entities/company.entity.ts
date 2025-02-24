// src/domain/entities/company.entity.ts
import { randomUUID } from 'node:crypto';

export class Company {
  public readonly id: string;
  public readonly name: string;
  public readonly address: string;
  public readonly cpfCnpj: string;
  public readonly slug: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly deletedAt: Date | null;

  private constructor(
    id: string,
    name: string,
    address: string,
    cpfCnpj: string,
    slug: string,
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | null,
  ) {
    this.id = id || randomUUID();
    this.name = name;
    this.address = address;
    this.cpfCnpj = cpfCnpj;
    this.slug = slug;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.deletedAt = deletedAt;
  }

  static create(
    id: string,
    name: string,
    address: string,
    cpfCnpj: string,
    slug: string,
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | null,
  ): Company {
    // Validações (por exemplo, nome mínimo, CPF/CNPJ válido, etc.)
    return new Company(
      id,
      name,
      address,
      cpfCnpj,
      slug,
      createdAt,
      updatedAt,
      deletedAt,
    );
  }
}
