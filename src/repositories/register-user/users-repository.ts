import type { Prisma, User } from '@prisma/client'

export interface UsersRepository {
  findById(id: string): Promise<User | null> // ✅ Método findById
  findByEmail(email: string): Promise<User | null>
  create(data: Prisma.UserCreateInput): Promise<User>
}
