import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { PrismaPasswordResetRepository } from '@/repositories/prisma/prisma-password- reset-repository'
import { ForgotPasswordUseCase } from '@/use-cases/forgot-password/forgot-password'

export function makeForgotPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const passwordResetRepository = new PrismaPasswordResetRepository()

  return new ForgotPasswordUseCase(usersRepository, passwordResetRepository)
}
