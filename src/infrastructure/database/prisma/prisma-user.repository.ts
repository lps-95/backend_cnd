import { CreateUserDTO } from '@/application/dtos/user.dto';
import { UserRole } from '@/domain/entities/employee.entity';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

// Tipo auxiliar para mapear os dados retornados do Prisma para os registros de empregados.
type PrismaEmployee = {
  id: string;
  user_id: string;
  company_id: string;
  role: string;
  start_date: Date;
  updated_at: Date;
  end_date: Date | null;
};

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<User[]> {
    throw new Error('Method not implemented.');
  }

  async create(data: CreateUserDTO): Promise<User> {
    const created = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        password_hash: data.password, // A lógica de hash deve ocorrer no domínio
        deleted_at: null,
      },
      include: { employees: true },
    });

    return User.create({
      name: created.name,
      email: created.email,
      passwordHash: created.password_hash,
      avatarUrl: created.avatar_url,
      id: created.id,
      createdAt: created.created_at,
      updatedAt: created.updated_at,
      employees: this.mapEmployees(created.employees),
      deletedAt: created.deleted_at,
    });
  }

  async save(user: User): Promise<User> {
    const saved = await this.prisma.user.upsert({
      where: { id: user.id },
      update: {
        name: user.name,
        email: user.email.toLowerCase(),
        password_hash: user.passwordHash,
        avatar_url: user.avatarUrl || null,
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email.toLowerCase(),
        password_hash: user.passwordHash,
        avatar_url: user.avatarUrl || null,
      },
      include: { employees: true },
    });

    return User.create({
      name: saved.name,
      email: saved.email,
      passwordHash: saved.password_hash,
      avatarUrl: saved.avatar_url,
      id: saved.id,
      createdAt: saved.created_at,
      updatedAt: saved.updated_at,
      employees: this.mapEmployees(saved.employees),
      deletedAt: saved.deleted_at,
    });
  }

  async update(userId: string, data: Partial<User>): Promise<User> {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        email: data.email?.toLowerCase(),
        avatar_url: data.avatarUrl || undefined,
      },
      include: { employees: true },
    });

    return User.create({
      name: updated.name,
      email: updated.email,
      passwordHash: updated.password_hash,
      avatarUrl: updated.avatar_url,
      id: updated.id,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
      employees: this.mapEmployees(updated.employees),
      deletedAt: updated.deleted_at,
    });
  }

  async delete(userId: string): Promise<User> {
    const deleted = await this.prisma.user.update({
      where: { id: userId },
      data: { deleted_at: new Date() },
      include: { employees: true },
    });

    return User.create({
      name: deleted.name,
      email: deleted.email,
      passwordHash: deleted.password_hash,
      avatarUrl: deleted.avatar_url,
      id: deleted.id,
      createdAt: deleted.created_at,
      updatedAt: deleted.updated_at,
      employees: this.mapEmployees(deleted.employees),
      deletedAt: deleted.deleted_at,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const found = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { employees: true },
    });
    return found
      ? User.create({
          name: found.name,
          email: found.email,
          passwordHash: found.password_hash,
          avatarUrl: found.avatar_url,
          id: found.id,
          createdAt: found.created_at,
          updatedAt: found.updated_at,
          employees: this.mapEmployees(found.employees),
          deletedAt: found.deleted_at,
        })
      : null;
  }

  async findById(id: string): Promise<User | null> {
    const found = await this.prisma.user.findUnique({
      where: { id },
      include: { employees: true },
    });
    return found
      ? User.create({
          name: found.name,
          email: found.email,
          passwordHash: found.password_hash,
          avatarUrl: found.avatar_url,
          id: found.id,
          createdAt: found.created_at,
          updatedAt: found.updated_at,
          employees: this.mapEmployees(found.employees),
          deletedAt: found.deleted_at,
        })
      : null;
  }
  private mapEmployees(
    employees: PrismaEmployee[] | null | undefined,
  ): User['employees'] {
    if (!employees) return [];
    return employees.map((emp) => ({
      id: emp.id,
      userId: emp.user_id,
      companyId: emp.company_id,
      role: emp.role === 'ADMIN' ? UserRole.ADMIN : UserRole.EMPLOYEE,
      startDate: emp.start_date,
      updatedAt: emp.updated_at,
      endDate: emp.end_date,
    }));
  }
}
