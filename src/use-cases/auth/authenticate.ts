// src/use-cases/authenticate/authenticate-use-case.ts
import type { UsersRepository } from '@/domain/user/repositories/users-repository'
import { env } from '@/env'
import { PrismaSessionsRepository } from '@/repositories/prisma/prisma-session-repository'
import type { PrismaTokensRepository } from '@/repositories/prisma/prisma-tokens-repository'
import { compare } from 'bcryptjs'
import { sign } from 'jsonwebtoken'
import { z } from 'zod'
import { AccountDisabledError } from '../errors/account-disabled-error'
import { GoogleUserLoginError } from '../errors/google-user-login-error'
import { InvalidCredentialsError } from '../errors/invalid-credentials-error'
import { InvalidEmailFormatError } from '../errors/invalid-email-format-error'
import { SessionExpiredError } from '../errors/sessions-expired-error'
import { TooManyLoginAttemptsError } from '../errors/too-many-login-attemps-error'

interface AuthenticateUseCaseRequest {
  email: string
  password: string
}

interface AuthenticateUseCaseResponse {
  token: string
  sessionId: string
}

const emailSchema = z.string().email()

const MAX_ATTEMPTS = 5
const ATTEMPT_WINDOW_MS = 5 * 60 * 1000 // 5 minutes

const failedAttempts = new Map<string, { count: number; lastAttempt: number }>()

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
    // Basic email validation
    try {
      emailSchema.parse(email)
    } catch {
      throw new InvalidEmailFormatError()
    }

    // Find the user by email
    const user = await this.usersRepository.findByEmail(email)
    if (!user) {
      throw new InvalidCredentialsError()
    }

    // Block deleted users
    if (user.deleted_at) {
      throw new AccountDisabledError()
    }

    // Block users without a password (Google login)
    if (!user.password_hash) {
      throw new GoogleUserLoginError()
    }

    // Brute force protection
    const now = Date.now()
    if (!failedAttempts.has(email)) {
      failedAttempts.set(email, { count: 0, lastAttempt: now })
    }
    const attempt = failedAttempts.get(email)!
    if (
      now - attempt.lastAttempt < ATTEMPT_WINDOW_MS &&
      attempt.count >= MAX_ATTEMPTS
    ) {
      throw new TooManyLoginAttemptsError()
    }
    attempt.count++
    attempt.lastAttempt = now

    // Verify the password
    const passwordMatches = await compare(password, user.password_hash)
    if (!passwordMatches) {
      throw new InvalidCredentialsError()
    }
    // Reset failed attempts after successful login
    failedAttempts.delete(email)

    // Create a session and verify its validity
    const session = await this.sessionsRepository.create(user.id)
    if (new Date(session.expires_at) < new Date()) {
      throw new SessionExpiredError()
    }

    // Revoke old tokens before creating a new one
    await this.tokensRepository.deleteByUserId(user.id)

    // Define token expiration and generate the JWT
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60) // 1 hour validity
    const token = this.generateToken(user.id, session.id)
    await this.tokensRepository.create(user.id, session.id, expiresAt)

    return { token, sessionId: session.id }
  }

  private generateToken(userId: string, sessionId: string): string {
    return sign({ id: userId, sessionId }, env.JWT_SECRET, { expiresIn: '1h' })
  }
}
