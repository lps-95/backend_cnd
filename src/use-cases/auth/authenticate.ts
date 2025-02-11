import { env } from '@/env'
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
}

export class AuthenticateUseCase {
  constructor(private usersRepository: UsersRepository) {}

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

    if (!env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables')
    }

    const token = sign({ id: user.id, email: user.email }, env.JWT_SECRET, {
      expiresIn: '12h',
    })

    return { token }
  }
}
