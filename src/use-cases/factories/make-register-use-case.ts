import { PrismaUsersRepository } from '@/repositories/prisma/register-user/prisma-users-repository'
import { RegisterUseCase } from '../register-user/register'

export function makeRegisterUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const registerUseCase = new RegisterUseCase(usersRepository)

  return registerUseCase
}
