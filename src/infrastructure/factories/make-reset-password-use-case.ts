import { PrismaPasswordResetRepository } from '@/domain/user/repositories/prisma/prisma-password- reset-repository'
import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { ResetPasswordUseCase } from '@/domain/user/use-case/reset-password/reset-password'

export function makeResetPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const passwordResetRepository = new PrismaPasswordResetRepository()

  return new ResetPasswordUseCase(usersRepository, passwordResetRepository)
}
