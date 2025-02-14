// src/use-cases/factories/make-get-user-profile-use-case.ts

import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { GetUserProfileUseCase } from '@/use-cases/get-user-profile/get-user-profile'

export function makeGetUserProfileUseCase(): GetUserProfileUseCase {
  const usersRepository = new PrismaUsersRepository()
  return new GetUserProfileUseCase(usersRepository)
}
