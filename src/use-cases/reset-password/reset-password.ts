import type { PrismaPasswordResetRepository } from '@/repositories/prisma/prisma-password- reset-repository'
import { PrismaUsersRepository } from '@/repositories/prisma/prisma-users-repository'
import { TokenExpiredError } from '@/use-cases/errors/token-expired-error'

import bcrypt from 'bcryptjs'

interface ResetPasswordRequest {
  token: string
  newPassword: string
}

export class ResetPasswordUseCase {
  constructor(
    private usersRepository: PrismaUsersRepository,
    private passwordResetRepository: PrismaPasswordResetRepository
  ) {}

  async execute({ token, newPassword }: ResetPasswordRequest) {
    const tokenData = await this.passwordResetRepository.findByToken(token)

    if (!tokenData || new Date(tokenData.expires_at) < new Date()) {
      throw new TokenExpiredError()
    }

    const hashedPassword = await bcrypt.hash(newPassword, 6)

    await this.usersRepository.updatePassword(tokenData.userId, hashedPassword)
    await this.passwordResetRepository.delete(token)
  }
}
