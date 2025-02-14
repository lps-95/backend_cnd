import { compare } from 'bcryptjs'
import { sign } from 'jsonwebtoken'
import { z } from 'zod'

import { AccountDisabledError } from '@/domain/auth/errors/account-disabled-error'
import { GoogleUserLoginError } from '@/domain/auth/errors/google-user-login-error'
import { InvalidCredentialsError } from '@/domain/auth/errors/invalid-credentials-error'

import { SessionExpiredError } from '@/domain/auth/errors/sessions-expired-error'
import { TooManyLoginAttemptsError } from '@/domain/auth/errors/too-many-login-attemps-error'
import type { UsersRepository } from '@/domain/user/repositories/users-repository'
import { env } from '@/env'

import { InvalidEmailFormatError } from '@/domain/user/errors/invalid-email-format-error'
import type { SessionsRepository } from '../../repositories/sessions-repository'
import type { TokensRepository } from '../../repositories/tokens-repository'

interface AuthenticateUseCaseRequest {
  email: string
  password: string
}

interface AuthenticateUseCaseResponse {
  token: string
  sessionId: string
}

export class AuthenticateUseCase {
  // Você pode configurar essas constantes em outro lugar,
  // ou até em variáveis de ambiente se desejar
  private static readonly MAX_ATTEMPTS = 5
  private static readonly ATTEMPT_WINDOW_MS = 5 * 60 * 1000 // 5 minutos

  // Aqui estamos controlando tentativas em memória,
  // mas para produção, considere usar Redis ou outro store centralizado
  private static failedAttempts = new Map<
    string,
    { count: number; lastAttempt: number }
  >()

  constructor(
    private usersRepository: UsersRepository,
    private sessionsRepository: SessionsRepository,
    private tokensRepository: TokensRepository
  ) {}

  public async execute({
    email,
    password,
  }: AuthenticateUseCaseRequest): Promise<AuthenticateUseCaseResponse> {
    this.validateEmail(email)
    const user = await this.getUserOrThrow(email)

    this.ensureUserIsActive(user)
    this.protectBruteForce(email)

    await this.validateUserPasswordOrThrow(user.password_hash, password)

    // Reset das tentativas após login bem-sucedido
    AuthenticateUseCase.failedAttempts.delete(email)

    const session = await this.createSessionOrThrow(user.id)
    await this.invalidateOldTokens(user.id)

    const token = this.generateToken(user.id, session.id)
    await this.tokensRepository.create(
      user.id,
      session.id,
      this.calculateExpiration()
    )

    return { token, sessionId: session.id }
  }

  // ----------------------------------------------------------------------------
  // Métodos privados para quebrar a lógica em partes mais legíveis e testáveis
  // ----------------------------------------------------------------------------

  private validateEmail(email: string): void {
    try {
      z.string().email().parse(email)
    } catch {
      throw new InvalidEmailFormatError()
    }
  }

  private async getUserOrThrow(email: string) {
    const user = await this.usersRepository.findByEmail(email)
    if (!user) {
      throw new InvalidCredentialsError()
    }
    return user
  }

  private ensureUserIsActive(user: {
    deleted_at: Date | null
    password_hash: string | null
  }) {
    // Usuário "deletado" => conta desativada
    if (user.deleted_at) {
      throw new AccountDisabledError()
    }

    // Usuário Google => não tem senha local
    if (!user.password_hash) {
      throw new GoogleUserLoginError()
    }
  }

  private protectBruteForce(email: string) {
    const now = Date.now()

    // Se não existe entry no Map, cria
    if (!AuthenticateUseCase.failedAttempts.has(email)) {
      AuthenticateUseCase.failedAttempts.set(email, {
        count: 0,
        lastAttempt: now,
      })
    }

    const attemptInfo = AuthenticateUseCase.failedAttempts.get(email)!
    // Se ainda está na janela de 5 minutos e já excedeu as tentativas
    if (
      now - attemptInfo.lastAttempt < AuthenticateUseCase.ATTEMPT_WINDOW_MS &&
      attemptInfo.count >= AuthenticateUseCase.MAX_ATTEMPTS
    ) {
      throw new TooManyLoginAttemptsError()
    }

    attemptInfo.count++
    attemptInfo.lastAttempt = now
  }

  private async validateUserPasswordOrThrow(
    passwordHash: string | null,
    plainPassword: string
  ) {
    // Se não há passwordHash, já teria falhado antes, mas deixamos a checagem extra
    if (!passwordHash) {
      throw new InvalidCredentialsError()
    }

    const passwordsMatch = await compare(plainPassword, passwordHash)
    if (!passwordsMatch) {
      throw new InvalidCredentialsError()
    }
  }

  private async createSessionOrThrow(userId: string) {
    const session = await this.sessionsRepository.create(userId)
    // Se, por algum motivo, a sessão já estiver expirada
    if (new Date(session.expires_at) < new Date()) {
      throw new SessionExpiredError()
    }
    return session
  }

  private async invalidateOldTokens(userId: string) {
    // Remove tokens antigos antes de criar um novo (garantindo single-session)
    await this.tokensRepository.deleteByUserId(userId)
  }

  private generateToken(userId: string, sessionId: string): string {
    // 1h de expiração (pode virar const ou .env)
    return sign({ id: userId, sessionId }, env.JWT_SECRET, { expiresIn: '1h' })
  }

  private calculateExpiration(): Date {
    return new Date(Date.now() + 1000 * 60 * 60) // 1 hora de validade
  }
}
