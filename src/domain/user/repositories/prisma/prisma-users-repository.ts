import { prisma } from '@/infrastructure/lib/prisma'
import type { Prisma, User } from '@prisma/client'

export class PrismaUsersRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  }

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } }) // ✅ Busca o usuário pelo ID
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data })
  }

  async createGoogleUser(name: string, email: string, avatar_url?: string) {
    return prisma.user.create({
      data: {
        name,
        email,
        password_hash: null, // Usuário do Google não tem senha
        avatar_url: avatar_url ?? null,
        created_at: new Date(),
        updated_at: new Date(),
      },
    })
  }

  async updatePassword(userId: string, newPasswordHash: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { password_hash: newPasswordHash },
    })
  }

  async delete(id: string) {
    await prisma.user.delete({ where: { id } })
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    const updatedUser = await prisma.user.update({
      where: { id },
      data,
    })

    return updatedUser
  }
}
