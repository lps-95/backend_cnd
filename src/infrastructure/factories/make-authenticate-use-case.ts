import { PrismaSessionsRepository } from '@/domain/auth/repositories/prisma/prisma-session-repository'
import { PrismaTokensRepository } from '@/domain/auth/repositories/prisma/prisma-tokens-repository'
import { AuthenticateUseCase } from '@/domain/auth/use-case/authenticate/authenticate'
import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'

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
