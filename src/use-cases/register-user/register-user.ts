import { UserAlreadyExistsError } from '@/domain/user/errors/user-already-exists-error'
import type { UsersRepository } from '@/domain/user/repositories/users-repository'
import { type User } from '@prisma/client'
import { hash } from 'bcryptjs'

interface RegisterUseCaseRequest {
  name: string
  email: string
  password: string
}

interface RegisterUseCaseResponse {
  user: User
}

export class RegisterUseCase {
  constructor(private usesRepository: UsersRepository) {}

  async execute({
    email,
    name,
    password,
  }: RegisterUseCaseRequest): Promise<RegisterUseCaseResponse> {
    const password_hash = await hash(password, 6)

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
