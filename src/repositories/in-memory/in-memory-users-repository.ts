import { type Prisma, type User } from '@prisma/client'
import { randomUUID } from 'crypto'
import type { UsersRepository } from '../register-user/users-repository'

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findByEmail(email: string): Promise<User | null> {
    return this.items.find((item) => item.email === email) ?? null
  }

  async findById(id: string): Promise<User | null> {
    return this.items.find((item) => item.id === id) ?? null
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    if (!data.password_hash) {
      throw new Error('A senha é obrigatória ao criar um usuário') // 🔹 Garante segurança
    }

    const user: User = {
      id: randomUUID(), // ✅ Gera um UUID aleatório
      name: data.name ?? null,
      email: data.email,
      password_hash: data.password_hash, // ✅ Agora sem `!`
      avatar_url: data.avatar_url ?? null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null, // ✅ Se suportar soft delete
    }

    this.items.push(user)
    return user
  }
}
