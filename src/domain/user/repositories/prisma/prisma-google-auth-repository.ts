import { prisma } from '@/infrastructure/lib/prisma'

export class PrismaGoogleAuthRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  }

  async createGoogleUser(name: string, email: string, avatar_url?: string) {
    return prisma.user.upsert({
      where: { email },
      update: { name, avatar_url },
      create: { name, email, avatar_url },
    })
  }
}
