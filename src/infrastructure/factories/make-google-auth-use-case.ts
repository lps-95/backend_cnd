import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { GoogleAuthUseCase } from '@/domain/user/use-case/google/google-auth'



export function makeGoogleAuthUseCase() {
  const usersRepository = new PrismaUsersRepository()

  return new GoogleAuthUseCase(usersRepository)
}
