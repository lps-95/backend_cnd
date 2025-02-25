import { randomUUID } from 'node:crypto';
import type { Employee } from './employee.entity';

export class User {
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly passwordHash: string;
  public readonly avatarUrl?: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly employees: Employee[];
  public readonly deletedAt?: Date | null;

  private constructor(props: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    avatarUrl?: string | null;
    createdAt: Date;
    updatedAt: Date;
    employees: Employee[];
    deletedAt?: Date | null;
  }) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.avatarUrl = props.avatarUrl;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.employees = props.employees;
    this.deletedAt = props.deletedAt;
  }

  /**
   * Método de fábrica para criar uma instância de User.
   * Propriedades não fornecidas serão definidas com valores default.
   */
  static create(props: {
    id?: string;
    name: string;
    email: string;
    passwordHash: string;
    avatarUrl?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
    employees?: Employee[];
    deletedAt?: Date | null;
  }): User {
    return new User({
      id: props.id ?? randomUUID(),
      name: props.name,
      email: props.email,
      passwordHash: props.passwordHash,
      avatarUrl: props.avatarUrl ?? null,
      createdAt: props.createdAt ?? new Date(),
      updatedAt: props.updatedAt ?? new Date(),
      employees: props.employees ?? [],
      deletedAt: props.deletedAt ?? null,
    });
  }
}
