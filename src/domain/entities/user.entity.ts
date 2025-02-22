import { compareSync, hashSync } from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Email } from '../value-objects/email.vo';

// Importe ou defina o tipo Employee corretamente
export interface Employee {
  id: string;
  userId: string;
  companyId: string;
  role: string;
  startDate: Date;
  updatedAt: Date;
  endDate: Date | null;
}

export class User {
  // Tornar todas as propriedades readonly para garantir imutabilidade
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly passwordHash: string;
  public readonly avatarUrl: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly employees: Employee[];
  public readonly deletedAt?: Date | null;

  private constructor(
    name: string,
    email: string,
    passwordHash: string,
    avatarUrl?: string | null,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    employees?: Employee[],
    deletedAt?: Date | null,
  ) {
    this.id = id ?? randomUUID();
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.avatarUrl = avatarUrl ?? null;
    this.createdAt = createdAt ?? new Date();
    this.updatedAt = updatedAt ?? new Date();
    this.employees = employees ?? [];
    this.deletedAt = deletedAt ?? null;
  }

  // Método de fábrica com validações adicionais
  static create(
    name: string,
    email: string,
    password: string,
    avatarUrl?: string | null,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    employees?: Employee[],
    deletedAt?: Date | null,
  ): User {
    if (!name || name.length < 3) {
      throw new Error('Nome deve ter pelo menos 3 caracteres.');
    }
    if (!email || !Email.validate(email)) {
      throw new Error('Email inválido.');
    }
    if (!password || password.length < 6) {
      throw new Error('Senha deve ter pelo menos 6 caracteres.');
    }

    const hashedPassword = password.startsWith('$2b$')
      ? password
      : hashSync(password, 10);

    return new User(
      name,
      email,
      hashedPassword,
      avatarUrl,
      id,
      createdAt,
      updatedAt,
      employees,
      deletedAt,
    );
  }

  comparePassword(password: string): boolean {
    return compareSync(password, this.passwordHash);
  }
}
