import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { RegisterUserUseCase } from '@/domain/user/use-case/register-user/register-user'

export function makeRegisterUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const registerUseCase = new RegisterUserUseCase(usersRepository)

  return registerUseCase
}
