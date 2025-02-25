/* eslint-disable @typescript-eslint/require-await */
// src/tests/repositories/in-memory/in-memory-user.repository.ts
import { CreateUserDTO } from '@/application/dtos/user.dto';
import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';

export class InMemoryUserRepository implements IUserRepository {
  private users: User[] = [];

  async findAll(): Promise<User[]> {
    // Embora não haja chamadas assíncronas reais, mantemos o async para a compatibilidade com a interface
    return this.users;
  }

  async create(data: CreateUserDTO): Promise<User> {
    // Mapeamento: O DTO possui "password" em texto puro e a entidade espera "passwordHash".
    const newUser = User.create({
      name: data.name,
      email: data.email,
      passwordHash: data.password, // Aqui você pode aplicar o hash se ainda não foi feito anteriormente
      employees: [],
      deletedAt: null,
    });
    this.users.push(newUser);
    return newUser;
  }

  async save(user: User): Promise<User> {
    const index = this.users.findIndex((u) => u.id === user.id);
    if (index !== -1) {
      this.users[index] = user;
    } else {
      this.users.push(user);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.users.find((u) => u.email === email.toLowerCase());
    return user ?? null;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.find((u) => u.id === id);
    return user ?? null;
  }

  async update(userId: string, data: Partial<User>): Promise<User> {
    const index = this.users.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new UserNotFoundException();
    }
    const currentUser = this.users[index];
    const updatedUser = User.create({
      name: data.name ?? currentUser.name,
      email: data.email ?? currentUser.email,
      passwordHash: currentUser.passwordHash, // mantém a senha original
      avatarUrl: data.avatarUrl ?? currentUser.avatarUrl,
      id: currentUser.id,
      createdAt: currentUser.createdAt,
      updatedAt: new Date(), // atualiza o timestamp
      employees: currentUser.employees,
      deletedAt: currentUser.deletedAt,
    });
    this.users[index] = updatedUser;
    return updatedUser;
  }

  async delete(userId: string): Promise<User> {
    const index = this.users.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new UserNotFoundException();
    }
    const deletedUser = this.users[index];
    // Neste repositório in-memory, removemos o usuário do array
    this.users.splice(index, 1);
    return deletedUser;
  }
}
