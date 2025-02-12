
import { PrismaTokensRepository } from '@/repositories/prisma/prisma-tokens-repository'
import { PrismaUsersRepository } from '@/repositories/prisma/prisma-users-repository'
import { AuthenticateUseCase } from '../auth/authenticate'
import { PrismaSessionsRepository } from '@/repositories/prisma/prisma-session-repository'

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
