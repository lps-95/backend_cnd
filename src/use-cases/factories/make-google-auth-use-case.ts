import { PrismaUsersRepository } from '@/domain/user/repositories/prisma-users-repository'
import { GoogleAuthUseCase } from '../google/google-auth'

export function makeGoogleAuthUseCase() {
  const usersRepository = new PrismaUsersRepository()

  return new GoogleAuthUseCase(usersRepository)
}
