// src/use-cases/reset-password/reset-password.ts
import { InvalidOrExpiredTokenError } from '@/domain/auth/errors/token-expired-error'
import type { UsersRepository } from '@/domain/user/repositories/users-repository'
import { hash } from 'bcryptjs'
import type { PrismaPasswordResetRepository } from '../../repositories/prisma/prisma-password- reset-repository'

interface ResetPasswordRequest {
  token: string
  newPassword: string
}

export class ResetPasswordUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private passwordResetRepository: PrismaPasswordResetRepository
  ) {}

  async execute({ token, newPassword }: ResetPasswordRequest): Promise<void> {
    // Find the token in the repository
    const resetToken = await this.passwordResetRepository.findById(token)

    // Validate the token (exists and not expired)
    if (!resetToken || resetToken.expires_at < new Date()) {
      throw new InvalidOrExpiredTokenError() // Token expired or invalid
    }

    // Hash the new password
    const hashedPassword = await hash(newPassword, 6)

    // Update the user's password
    await this.usersRepository.updatePassword(resetToken.userId, hashedPassword)

    // Optionally, remove or invalidate the reset token
    await this.passwordResetRepository.delete(token)
  }
}
