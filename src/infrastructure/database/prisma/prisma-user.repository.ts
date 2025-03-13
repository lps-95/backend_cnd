// src/infrastructure/database/prisma/prisma-user.repository.ts
import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Converte o objeto retornado pelo Prisma para a entidade User,
  // incluindo a relação employees e a empresa vinculada a cada employee.
  private mapPrismaUserToEntity(prismaUser: any): User {
    return User.create({
      id: prismaUser.id,
      name: prismaUser.name,
      email: prismaUser.email,
      passwordHash: prismaUser.password_hash,
      avatarUrl: prismaUser.avatar_url,
      createdAt: prismaUser.created_at,
      updatedAt: prismaUser.updated_at,
      deletedAt: prismaUser.deleted_at,
      // Mapeia os empregados, incluindo os dados da empresa vinculada.
      employees: prismaUser.employees.map((emp: any) => ({
        companyId: emp.company_id,
        role: emp.role,
        company: emp.company
          ? {
              id: emp.company.id,
              name: emp.company.name,
              cnpj: emp.company.cnpj,
              // Adicione outros campos conforme necessário.
            }
          : null,
      })),
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { email, deleted_at: null },
      include: { employees: { include: { company: true } } },
    });
    return user ? this.mapPrismaUserToEntity(user) : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id, deleted_at: null },
      include: { employees: { include: { company: true } } },
    });
    return user ? this.mapPrismaUserToEntity(user) : null;
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: { deleted_at: null },
      include: { employees: { include: { company: true } } },
    });
    return users.map((user) => this.mapPrismaUserToEntity(user));
  }

  async save(user: User): Promise<User> {
    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        name: user.name,
        avatar_url: user.avatarUrl,
        updated_at: new Date(),
      },
      include: { employees: { include: { company: true } } },
    });
    return this.mapPrismaUserToEntity(updatedUser);
  }

  async create(data: CreateUserDTO): Promise<User> {
    console.log('🔍 Recebendo dados para criar usuário:', data);
    const hashedPassword = await hash(data.password, 10);
    const createdUser = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password_hash: hashedPassword,
      },
      include: { employees: { include: { company: true } } },
    });
    console.log('✅ Usuário salvo no banco:', createdUser);
    return this.mapPrismaUserToEntity(createdUser);
  }

  async update(userId: string, data: Partial<User>): Promise<User> {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        avatar_url: data.avatarUrl,
        updated_at: new Date(),
      },
      include: { employees: { include: { company: true } } },
    });
    return this.mapPrismaUserToEntity(updatedUser);
  }

  async delete(userId: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new Error('Usuário não encontrado.');
    const deletedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { deleted_at: new Date() },
      include: { employees: { include: { company: true } } },
    });
    return this.mapPrismaUserToEntity(deletedUser);
  }
}
