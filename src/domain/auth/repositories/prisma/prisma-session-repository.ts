import { prisma } from '@/infrastructure/lib/prisma'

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
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    })
    if (session && new Date(session.expires_at) < new Date()) {
      return null
    }
    return session
  }

  async delete(sessionId: string) {
    return prisma.session.delete({
      where: { id: sessionId },
    })
  }
}
