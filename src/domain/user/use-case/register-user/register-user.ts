import { UserAlreadyExistsError } from '@/domain/user/errors/user-already-exists-error'
import type { UsersRepository } from '@/domain/user/repositories/users-repository'
import { type User } from '@prisma/client'
import { hash } from 'bcryptjs'

interface RegisterUserUseCaseRequest {
  name: string
  email: string
  password: string
}

interface RegisterUserUseCaseResponse {
  user: User
}

export class RegisterUserUseCase {
  private readonly SALT_ROUNDS = 6

  constructor(private usesRepository: UsersRepository) {}

  async execute({
    email,
    name,
    password,
  }: RegisterUserUseCaseRequest): Promise<RegisterUserUseCaseResponse> {
    const password_hash = await hash(password, this.SALT_ROUNDS)

    const userWithSameEmail = await this.usesRepository.findByEmail(email)

    if (userWithSameEmail) {
      throw new UserAlreadyExistsError()
    }
    // const prismaUsersRepository = new PrismaUsersRepository()

    const user = await this.usesRepository.create({
      name,
      email,
      password_hash,
    })
    return { user }
  }
}
