import { PrismaPasswordResetRepository } from '@/repositories/prisma/prisma-password- reset-repository'
import { PrismaUsersRepository } from '@/repositories/prisma/prisma-users-repository'
import { ForgotPasswordUseCase } from '../forgot-password/forgot-password'

export function makeForgotPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const passwordResetRepository = new PrismaPasswordResetRepository()

  return new ForgotPasswordUseCase(usersRepository, passwordResetRepository)
}
