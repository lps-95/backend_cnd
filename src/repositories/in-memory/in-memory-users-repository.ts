import { type Prisma, type User } from '@prisma/client'
import { randomUUID } from 'crypto'
import type { UsersRepository } from '../register-user/users-repository'

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findByEmail(email: string) {
    return this.items.find((item) => item.email === email) ?? null
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    const user: User = {
      id: randomUUID(), // ✅ Gera um UUID aleatório
      name: data.name ?? null,
      avatar_url: data.avatar_url ?? null,
      email: data.email,
      password_hash: data.password_hash!,
      created_at: new Date(),
      updated_at: new Date(), // ✅ Adiciona updated_at como no banco
      deleted_at: null, // ✅ Se suportar soft delete
    }

    this.items.push(user)
    return user
  }
}
