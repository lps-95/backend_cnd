import { prisma } from '@/infrastructure/lib/prisma'
import { TokenType } from '@prisma/client'

export class PrismaTokensRepository {
  async create(userId: string, sessionId: string, expiresAt: Date) {
    return prisma.token.create({
      data: {
        userId,
        session_id: sessionId, // 🔹 Associando o token à sessão correta
        type: TokenType.AUTH_SESSION,
        created_at: new Date(),
        expires_at: expiresAt,
      },
    })
  }

  async findBySessionId(sessionId: string) {
    return prisma.token.findFirst({
      where: { session_id: sessionId },
    })
  }

  async deleteBySessionId(sessionId: string): Promise<{ count: number }> {
    return prisma.token.deleteMany({
      where: { session_id: sessionId },
    })
  }
  async invalidate(sessionId: string): Promise<void> {
    await prisma.token.deleteMany({
      where: { session_id: sessionId },
    })
  }

  async deleteByUserId(userId: string): Promise<{ count: number }> {
    return prisma.token.deleteMany({
      where: { userId },
    })
  }
}
