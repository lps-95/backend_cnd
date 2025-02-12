import { prisma } from '@/lib/prisma'

export class PrismaSessionsRepository {
  async create(userId: string) {
    return prisma.session.create({
      data: {
        userId,
        created_at: new Date(),
        expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24h de validade
      },
    })
  }

  async findById(sessionId: string) {
    return prisma.session.findUnique({
      where: { id: sessionId },
    })
  }

  async delete(sessionId: string) {
    return prisma.session.delete({
      where: { id: sessionId },
    })
  }
}
