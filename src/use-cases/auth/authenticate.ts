import { env } from '@/env'
import { PrismaSessionsRepository } from '@/repositories/prisma/prisma-session-repository'
import type { PrismaTokensRepository } from '@/repositories/prisma/prisma-tokens-repository'
import type { UsersRepository } from '@/repositories/register-user/users-repository'
import { compare } from 'bcryptjs'
import { sign } from 'jsonwebtoken'
import { InvalidCredentialsError } from '../errors/invalid-credentials-error'

interface AuthenticateUseCaseRequest {
  email: string
  password: string
}

interface AuthenticateUseCaseResponse {
  token: string
  sessionId: string
}

export class AuthenticateUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private sessionsRepository: PrismaSessionsRepository,
    private tokensRepository: PrismaTokensRepository
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateUseCaseRequest): Promise<AuthenticateUseCaseResponse> {
    const user = await this.usersRepository.findByEmail(email)

    if (!user || !user.password_hash) {
      throw new InvalidCredentialsError()
    }

    const passwordMatches = await compare(password, user.password_hash)

    if (!passwordMatches) {
      throw new InvalidCredentialsError()
    }

    const session = await this.sessionsRepository.create(user.id)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60)

    const token = this.generateToken(user.id, session.id)

    await this.tokensRepository.create(user.id, session.id, expiresAt)

    return { token, sessionId: session.id }
  }

  private generateToken(userId: string, sessionId: string): string {
    return sign({ id: userId, sessionId }, env.JWT_SECRET, { expiresIn: '1h' })
  }
}
