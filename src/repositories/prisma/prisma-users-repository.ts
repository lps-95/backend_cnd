import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
import type { UsersRepository } from '../register-user/users-repository'

export class PrismaUsersRepository implements UsersRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  }

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } }) // ✅ Busca o usuário pelo ID
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data })
  }
}
