import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { DeleteUserUseCase } from '@/domain/user/use-case/delete-user/delete-user-use-case'

export function makeDeleteUserUseCase() {
  const usersRepository = new PrismaUsersRepository()
  return new DeleteUserUseCase(usersRepository)
}
