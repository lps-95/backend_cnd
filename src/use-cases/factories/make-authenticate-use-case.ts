import { PrismaUsersRepository } from '@/domain/user/repositories/prisma-users-repository'
import { PrismaSessionsRepository } from '@/repositories/prisma/prisma-session-repository'
import { PrismaTokensRepository } from '@/repositories/prisma/prisma-tokens-repository'
import { AuthenticateUseCase } from '../auth/authenticate'

export function makeAuthenticateUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const sessionsRepository = new PrismaSessionsRepository()
  const tokensRepository = new PrismaTokensRepository() // 🔹 Criando instância do TokensRepository

  return new AuthenticateUseCase(
    usersRepository,
    sessionsRepository,
    tokensRepository
  )
}
