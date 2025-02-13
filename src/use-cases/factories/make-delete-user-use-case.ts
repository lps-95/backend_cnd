import { PrismaUsersRepository } from '@/domain/user/repositories/prisma-users-repository'
import { DeleteUserUseCase } from '../delete-user/delete-user'

export function makeDeleteUserUseCase() {
  const usersRepository = new PrismaUsersRepository()
  return new DeleteUserUseCase(usersRepository)
}
