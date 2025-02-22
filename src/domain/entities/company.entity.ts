// src/domain/entities/company.entity.ts
import { randomUUID } from 'node:crypto';

export class Company {
  public readonly id: string;
  public readonly name: string;
  public readonly address: string;
  public readonly slug: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly deletedAt?: Date | null;

  private constructor(
    name: string,
    address: string,
    slug: string,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    deletedAt?: Date | null,
  ) {
    this.id = id ?? randomUUID();
    this.name = name;
    this.address = address;
    this.slug = slug;
    this.createdAt = createdAt ?? new Date();
    this.updatedAt = updatedAt ?? new Date();
    this.deletedAt = deletedAt ?? null;
  }

  static create(
    name: string,
    address: string,
    slug: string,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    deletedAt?: Date | null,
  ): Company {
    if (!name || name.length < 3) {
      throw new Error('O nome deve ter pelo menos 3 caracteres.');
    }
    // Você pode adicionar validações adicionais aqui, como para o endereço ou slug.
    return new Company(
      name,
      address,
      slug,
      id,
      createdAt,
      updatedAt,
      deletedAt,
    );
  }
}
