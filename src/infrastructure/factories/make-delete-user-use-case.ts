import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { DeleteUserUseCase } from '@/use-cases/delete-user/delete-user'

export function makeDeleteUserUseCase() {
  const usersRepository = new PrismaUsersRepository()
  return new DeleteUserUseCase(usersRepository)
}
