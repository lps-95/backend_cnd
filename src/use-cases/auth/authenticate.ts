import { env } from '@/env'
import { PrismaSessionsRepository } from '@/repositories/prisma/prisma-session-repository'
import type { PrismaTokensRepository } from '@/repositories/prisma/prisma-tokens-repository'
import type { UsersRepository } from '@/repositories/register-user/users-repository'
import { compare } from 'bcryptjs'
import { sign } from 'jsonwebtoken'
import { z } from 'zod'
import { InvalidCredentialsError } from '../errors/invalid-credentials-error'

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
const ATTEMPT_WINDOW_MS = 5 * 60 * 1000 // 5 minutos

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
    // Validação básica do email
    try {
      emailSchema.parse(email)
    } catch {
      throw new Error('Formato de e-mail inválido.')
    }

    // Busca o usuário pelo email
    const user = await this.usersRepository.findByEmail(email)
    if (!user) {
      throw new InvalidCredentialsError()
    }

    // Bloqueia usuários deletados
    if (user.deleted_at) {
      throw new Error('Conta não encontrada ou desativada.')
    }

    // Bloqueia usuários sem senha (login via Google)
    if (!user.password_hash) {
      throw new Error('Usuário cadastrado via Google. Use o login social.')
    }

    // Proteção contra força bruta
    const now = Date.now()
    if (!failedAttempts.has(email)) {
      failedAttempts.set(email, { count: 0, lastAttempt: now })
    }
    const attempt = failedAttempts.get(email)!
    if (
      now - attempt.lastAttempt < ATTEMPT_WINDOW_MS &&
      attempt.count >= MAX_ATTEMPTS
    ) {
      throw new Error('Muitas tentativas de login. Tente novamente mais tarde.')
    }
    attempt.count++
    attempt.lastAttempt = now

    // Verifica se a senha bate
    const passwordMatches = await compare(password, user.password_hash)
    if (!passwordMatches) {
      throw new InvalidCredentialsError()
    }
    // Reseta as tentativas falhas após o sucesso
    failedAttempts.delete(email)

    // Cria a sessão e verifica se está válida (apesar de ser recém-criada, por segurança)
    const session = await this.sessionsRepository.create(user.id)
    if (new Date(session.expires_at) < new Date()) {
      throw new Error('Sessão expirada. Faça login novamente.')
    }

    // Revoga tokens antigos antes de criar um novo
    await this.tokensRepository.deleteByUserId(user.id)

    // Define a validade do token e gera o token JWT
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60) // 1h de validade
    const token = this.generateToken(user.id, session.id)
    await this.tokensRepository.create(user.id, session.id, expiresAt)

    return { token, sessionId: session.id }
  }

  private generateToken(userId: string, sessionId: string): string {
    return sign({ id: userId, sessionId }, env.JWT_SECRET, { expiresIn: '1h' })
  }
}
