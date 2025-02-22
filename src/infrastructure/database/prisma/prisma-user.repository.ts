import { CreateUserDTO } from '@/application/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';

// Defina o tipo para os registros de empregados retornados pelo Prisma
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

  // Exemplo de um método delete para soft delete (opcional)
  async delete(userId: string): Promise<User> {
    try {
      const deletedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          deleted_at: new Date(),
        },
        include: { employees: true },
      });
      if (deletedUser.employees) {
        return User.create(
          deletedUser.name,
          deletedUser.email,
          deletedUser.password_hash,
          deletedUser.avatar_url,
          deletedUser.id,
          deletedUser.created_at,
          deletedUser.updated_at,
          this.mapEmployees(deletedUser.employees),
        );
      } else {
        return User.create(
          deletedUser.name,
          deletedUser.email,
          deletedUser.password_hash,
          deletedUser.avatar_url,
          deletedUser.id,
          deletedUser.created_at,
          deletedUser.updated_at,
          [],
        );
      }
    } catch (error) {
      console.error('Erro no repositório ao deletar usuário:', error);
      throw error;
    }
  }

  private mapEmployees(
    employees: PrismaEmployee[] | null | undefined,
  ): User['employees'] {
    if (!employees) return [];
    return employees.map((emp) => ({
      id: emp.id,
      userId: emp.user_id,
      companyId: emp.company_id,
      role: emp.role,
      startDate: emp.start_date,
      updatedAt: emp.updated_at,
      endDate: emp.end_date,
    }));
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      include: { employees: true },
      where: { deleted_at: null },
    });
    return users.map((user) =>
      User.create(
        user.name, // name
        user.email, // email
        user.password_hash, // password (já hasheada)
        user.avatar_url, // avatarUrl
        user.id, // id
        user.created_at, // createdAt
        user.updated_at, // updatedAt
        this.mapEmployees(user.employees ?? null),
      ),
    );
  }

  async create(data: CreateUserDTO): Promise<User> {
    const hashedPassword = await hash(data.password, 10);
    const createdUser = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        password_hash: hashedPassword,
        avatar_url: data.avatarUrl ?? null,
        deleted_at: null,
      },
      include: { employees: true },
    });

    return User.create(
      createdUser.name,
      createdUser.email,
      createdUser.password_hash,
      createdUser.avatar_url,
      createdUser.id,
      createdUser.created_at,
      createdUser.updated_at,
      this.mapEmployees(
        (createdUser.employees as PrismaEmployee[] | null | undefined) ?? [],
      ),
    );
  }

  async update(userId: string, data: Partial<User>): Promise<User> {
    const updateData: Partial<{
      name: string;
      email: string;
      password_hash: string;
      avatar_url?: string;
    }> = {
      name: data.name,
      email: data.email?.toLowerCase(),
      avatar_url: data.avatarUrl ?? undefined,
    };

    if (data.passwordHash) {
      updateData.password_hash = await hash(data.passwordHash, 10);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: { employees: true },
    });

    return User.create(
      updatedUser.name,
      updatedUser.email,
      updatedUser.password_hash,
      updatedUser.avatar_url,
      updatedUser.id,
      updatedUser.created_at,
      updatedUser.updated_at,
      this.mapEmployees(updatedUser.employees),
    );
  }

  async save(user: User): Promise<User> {
    const savedUser = await this.prisma.user.upsert({
      where: { id: user.id },
      update: {
        name: user.name,
        email: user.email.toLowerCase(),
        password_hash: user.passwordHash,
        avatar_url: user.avatarUrl ?? undefined,
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email.toLowerCase(),
        password_hash: user.passwordHash,
        avatar_url: user.avatarUrl ?? undefined,
      },
      include: { employees: true },
    });

    return User.create(
      savedUser.name,
      savedUser.email,
      savedUser.password_hash,
      savedUser.avatar_url,
      savedUser.id,
      savedUser.created_at,
      savedUser.updated_at,
      this.mapEmployees(savedUser.employees),
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { employees: true },
    });
    return user
      ? User.create(
          user.name,
          user.email,
          user.password_hash,
          user.avatar_url,
          user.id,
          user.created_at,
          user.updated_at,
          this.mapEmployees(user.employees),
        )
      : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { employees: true },
    });
    return user
      ? User.create(
          user.name,
          user.email,
          user.password_hash,
          user.avatar_url,
          user.id,
          user.created_at,
          user.updated_at,
          this.mapEmployees(user.employees),
        )
      : null;
  }
}
