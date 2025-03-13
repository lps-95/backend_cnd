import type { Employee, UserRole } from '@prisma/client';
import type { IEmployee } from './employee.interface';

export interface CreateUserDTO {
  id?: string;
  name: string;
  email: string;
  password: string;
  avatarUrl?: string;
}

export interface IUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
  employees: IEmployee[];
  comparePassword?(password: string): boolean;
}

export interface JwtPayload {
  email: string;
  sub: string;
  employees?: { companyId: string; role: UserRole }[]; // 🔥 Adicionamos `employees`
}
