import type { User } from '@prisma/client'
import { randomUUID } from 'crypto'
import type { UsersRepository } from '../prisma/auth-user/auth-repository'

export class InMemoryUsersRepository implements UsersRepository {
  public users: User[] = []

  async findByEmail(email: string) {
    return this.users.find((user) => user.email === email) || null
  }

  async create(data: Omit<User, 'id'>) {
    const user: User = {
      id: randomUUID(),
      ...data,
    }

    this.users.push(user)
    return user
  }
}
