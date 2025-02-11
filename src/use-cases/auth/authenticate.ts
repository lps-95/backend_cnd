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

    if (!user) {
      throw new InvalidCredentialsError()
    }

    const isPasswordValid = await compare(password, user.password_hash!)

    if (!isPasswordValid) {
      throw new InvalidCredentialsError()
    }

    const token = sign(
      { id: user.id, email: user.email, password: user.password_hash },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '1h' }
    )

    return { token }
  }
}
