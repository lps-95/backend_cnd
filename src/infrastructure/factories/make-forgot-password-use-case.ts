import { PrismaPasswordResetRepository } from '@/domain/user/repositories/prisma/prisma-password- reset-repository'
import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { ForgotPasswordUseCase } from '@/domain/user/use-case/forgot-password/forgot-password'

export function makeForgotPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const passwordResetRepository = new PrismaPasswordResetRepository()

  return new ForgotPasswordUseCase(usersRepository, passwordResetRepository)
}
