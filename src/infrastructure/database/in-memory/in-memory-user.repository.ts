import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { hash } from 'bcryptjs';

export class InMemoryUserRepository implements IUserRepository {
  private users: User[] = [];

  findByEmail(email: string): Promise<User | null> {
    return Promise.resolve(
      this.users.find((user) => user.email === email) ?? null,
    );
  }

  findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.find((user) => user.id === id) ?? null);
  }

  findAll(): Promise<User[]> {
    return Promise.resolve(this.users);
  }

  save(user: User): Promise<User> {
    const index = this.users.findIndex((u) => u.id === user.id);
    if (index !== -1) {
      this.users[index] = user;
    } else {
      this.users.push(user);
    }
    return Promise.resolve(user);
  }

  async create(data: CreateUserDTO): Promise<User> {
    const user = User.create({
      ...data,
      passwordHash: await hash(data.password, 10), // assuming you have a hash function
    });
    this.users.push(user);
    return Promise.resolve(user);
  }

  async update(userId: string, data: Partial<User>): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new Error('Usuário não encontrado.');

    const updatedUser = User.create({
      ...user,
      ...data,
      passwordHash: user.passwordHash, // Garantir compatibilidade
      updatedAt: new Date(),
    });

    await this.save(updatedUser);
    return updatedUser;
  }

  async delete(userId: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new Error('Usuário não encontrado.');

    const deletedUser = User.create({
      ...user,
      deletedAt: new Date(),
      passwordHash: user.passwordHash, // Garantir compatibilidade
    });

    await this.save(deletedUser);
    return deletedUser;
  }
}
