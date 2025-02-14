// src/repositories/prisma/prisma-password-reset-repository.ts
import { prisma } from '@/infrastructure/lib/prisma'

import type { PasswordReset } from '@prisma/client'
import type { PasswordResetRepository } from '../user/password-reset-repository'

export class PrismaPasswordResetRepository implements PasswordResetRepository {
  async create(userId: string, expiresAt: Date): Promise<PasswordReset> {
    return prisma.passwordReset.create({
      data: {
        userId,
        expires_at: expiresAt,
      },
    })
  }

  async findById(id: string): Promise<PasswordReset | null> {
    return prisma.passwordReset.findUnique({
      where: { id },
    })
  }

  async delete(id: string): Promise<void> {
    await prisma.passwordReset.delete({
      where: { id },
    })
  }
}
