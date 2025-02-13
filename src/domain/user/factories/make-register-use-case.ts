import { PrismaUsersRepository } from '@/domain/user/repositories/prisma-users-repository'
import { RegisterUseCase } from '../use-case/register-user/register-user'

export function makeRegisterUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const registerUseCase = new RegisterUseCase(usersRepository)

  return registerUseCase
}
