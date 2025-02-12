
import { PrismaPasswordResetRepository } from '@/repositories/prisma/prisma-password- reset-repository'
import { PrismaUsersRepository } from '@/repositories/prisma/prisma-users-repository'
import { ResetPasswordUseCase } from '../reset-password/reset-password'


export function makeResetPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const passwordResetRepository = new PrismaPasswordResetRepository()

  return new ResetPasswordUseCase(usersRepository, passwordResetRepository)
}
