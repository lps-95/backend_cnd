import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'



export function makeGoogleAuthUseCase() {
  const usersRepository = new PrismaUsersRepository()

  return new GoogleAuthUseCase(usersRepository)
}
