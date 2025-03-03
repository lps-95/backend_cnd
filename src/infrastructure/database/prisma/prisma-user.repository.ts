import { CreateUserDTO } from '@/application/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { email, deleted_at: null },
    });
    return user
      ? User.create({ ...user, passwordHash: user.password_hash })
      : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id, deleted_at: null },
    });
    return user
      ? User.create({ ...user, passwordHash: user.password_hash })
      : null;
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: { deleted_at: null },
    });
    return users.map((user) =>
      User.create({ ...user, passwordHash: user.password_hash }),
    );
  }

  async save(user: User): Promise<User> {
    await this.prisma.user.update({
      where: { id: user.id },
      data: { ...user, password_hash: user.passwordHash },
    });
    return user;
  }

  async create(data: CreateUserDTO): Promise<User> {
    const hashedPassword = await hash(data.password, 10);
    const user = User.create({ ...data, passwordHash: hashedPassword });
    const createdUser = await this.prisma.user.create({
      data: { ...user, password_hash: user.passwordHash },
    });
    return User.create({
      ...createdUser,
      passwordHash: createdUser.password_hash,
    });
  }

  async update(userId: string, data: Partial<User>): Promise<User> {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data,
    });
    return User.create({
      ...updatedUser,
      passwordHash: updatedUser.password_hash,
    });
  }

  async delete(userId: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new Error('Usuário não encontrado.');
    await this.prisma.user.update({
      where: { id: userId },
      data: { deleted_at: new Date() },
    });
    return User.create({
      ...user,
      deletedAt: new Date(),
      passwordHash: user.passwordHash,
    });
  }
}
