import { validateEmail } from '@/domain/value-objects/email.vo';
import { Logger } from '@nestjs/common';
import { hashSync } from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import type { UserRole } from './employee.entity';

export class User {
  private static readonly logger = new Logger(User.name);

  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly passwordHash: string;
  public readonly avatarUrl?: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly deletedAt?: Date | null;
  public readonly employees?: { companyId: string; role: UserRole }[];

  private constructor(props: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    avatarUrl?: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
    employees?: { companyId: string; role: UserRole }[];
  }) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.avatarUrl = props.avatarUrl;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.deletedAt = props.deletedAt;
    this.employees = props.employees;
  }

  static create(props: {
    id?: string;
    name: string;
    email: string;
    passwordHash: string;
    avatarUrl?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
    employees?: { companyId: string; role: UserRole }[];
  }): User {
    if (!props.name.trim()) {
      throw new Error('O nome do usuário não pode estar vazio.');
    }
    if (!validateEmail(props.email)) {
      throw new Error('E-mail inválido.');
    }

    User.logger.log(`Criando usuário: ${props.email}`);

    return new User({
      id: props.id ?? randomUUID(),
      name: props.name,
      email: props.email.toLowerCase(),
      passwordHash: props.passwordHash,
      avatarUrl: props.avatarUrl ?? null,
      createdAt: props.createdAt ?? new Date(),
      updatedAt: props.updatedAt ?? new Date(),
      deletedAt: props.deletedAt ?? null,
      employees: props.employees,
    });
  }

  updateEmail(newEmail: string): User {
    if (!validateEmail(newEmail)) {
      throw new Error('E-mail inválido.');
    }
    User.logger.log(
      `Atualizando e-mail de ${this.email} para ${newEmail.toLowerCase()}`,
    );
    return new User({
      ...this,
      email: newEmail.toLowerCase(),
      updatedAt: new Date(),
    });
  }

  static hashPassword(password: string): string {
    return hashSync(password, 10);
  }
}
