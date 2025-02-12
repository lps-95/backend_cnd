import { prisma } from '@/lib/prisma'
import { randomUUID } from 'crypto'

export class PrismaPasswordResetRepository {
  async create(userId: string, expireAt: Date) {
    return prisma.token.create({
      data: {
        id: randomUUID(),
        userId,
        type: 'PASSWORD_RECOVER',
        created_at: new Date(),
        expires_at: expireAt,
      },
    })
  }
  async findByToken(tokenId: string) {
    return prisma.token.findUnique({
      where: { id: tokenId, type: 'PASSWORD_RECOVER' },
    })
  }
  async delete(tokenId: string) {
    return prisma.token.delete({
      where: { id: tokenId },
    })
  }
}
