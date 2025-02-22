// src/tests/repositories/in-memory/in-memory-user.repository.ts
import { CreateUserDTO } from '@/application/dtos/user.dto';
import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';

export class InMemoryUserRepository implements IUserRepository {
  private users: User[] = [];

  findAll(): Promise<User[]> {
    return Promise.resolve(this.users);
  }

  create(data: CreateUserDTO): Promise<User> {
    const newUser = User.create(
      data.name,
      data.email,
      data.password,
      data.avatarUrl ?? undefined,
    );
    this.users.push(newUser);
    return Promise.resolve(newUser);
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

  findByEmail(email: string): Promise<User | null> {
    const user = this.users.find((user) => user.email === email.toLowerCase());
    return Promise.resolve(user ?? null);
  }

  findById(id: string): Promise<User | null> {
    const user = this.users.find((user) => user.id === id);
    return Promise.resolve(user ?? null);
  }

  update(userId: string, data: Partial<User>): Promise<User> {
    const index = this.users.findIndex((user) => user.id === userId);
    if (index === -1) {
      throw new UserNotFoundException();
    }
    // Atualiza apenas os campos permitidos
    const updatedUser = User.create(
      data.name ?? this.users[index].name,
      data.email ?? this.users[index].email,
      this.users[index].passwordHash, // mantém a senha original
      data.avatarUrl ?? this.users[index].avatarUrl,
      this.users[index].id,
      this.users[index].createdAt,
      new Date(), // atualiza a data de atualização
      this.users[index].employees,
      // Se houver campo deletedAt, pode ser passado também
    );
    this.users[index] = updatedUser;
    return Promise.resolve(updatedUser);
  }

  delete(userId: string): Promise<User> {
    const index = this.users.findIndex((user) => user.id === userId);
    if (index === -1) {
      throw new UserNotFoundException();
    }
    const deletedUser = this.users[index];
    this.users.splice(index, 1);
    return Promise.resolve(deletedUser);
  }
}
