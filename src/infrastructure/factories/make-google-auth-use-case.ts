import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { GoogleAuthUseCase } from '@/use-cases/google/google-auth'


export function makeGoogleAuthUseCase() {
  const usersRepository = new PrismaUsersRepository()

  return new GoogleAuthUseCase(usersRepository)
}
