import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'

export class PrismaUsersRepository {
  async findByEmail(email: string) {
    const user = prisma.user.findUnique({
      where: {
        email,
      },
    })
    return user
  }

  async create(data: Prisma.UserCreateInput) {
    const user = await prisma.user.create({
      data,
    })
    return user
  }
}
