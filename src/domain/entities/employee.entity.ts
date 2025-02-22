// src/domain/entities/employee.entity.ts
import { randomUUID } from 'node:crypto';

export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
}

export class Employee {
  public readonly id: string;
  public readonly userId: string;
  public readonly companyId: string;
  public readonly role: UserRole;
  public readonly startDate: Date;
  public readonly endDate: Date | null;

  private constructor(
    userId: string,
    companyId: string,
    role: UserRole,
    startDate: Date,
    id: string,
    endDate: Date | null,
  ) {
    this.id = id;
    this.userId = userId;
    this.companyId = companyId;
    this.role = role;
    this.startDate = startDate;
    this.endDate = endDate;
  }

  static create(
    userId: string,
    companyId: string,
    role: UserRole,
    startDate?: Date,
    id?: string,
    endDate?: Date | null,
  ): Employee {
    return new Employee(
      userId,
      companyId,
      role,
      startDate ?? new Date(),
      id ?? randomUUID(),
      endDate ?? null,
    );
  }
}
