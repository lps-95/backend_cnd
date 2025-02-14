import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { PrismaPasswordResetRepository } from '@/repositories/prisma/prisma-password- reset-repository'
import { ResetPasswordUseCase } from '@/use-cases/reset-password/reset-password'

export function makeResetPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const passwordResetRepository = new PrismaPasswordResetRepository()

  return new ResetPasswordUseCase(usersRepository, passwordResetRepository)
}
