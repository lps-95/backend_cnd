import type { UsersRepository } from '@/repositories/prisma/register-user/users-repository'
import { Role, type User } from '@prisma/client'
import { hash } from 'bcryptjs'
import { UserAlreadyExistsError } from '../errors/user-already-exists-error'

interface RegisterUseCaseRequest {
  name: string
  email: string
  password: string
  role: Role
}

interface RegisterUseCaseResponse {
  user: User
}

export class RegisterUseCase {
  constructor(private useRepository: UsersRepository) {}

  async execute({
    email,
    name,
    password,
    role,
  }: RegisterUseCaseRequest): Promise<RegisterUseCaseResponse> {
    const password_hash = await hash(password, 6)

    const userWithSameEmail = await this.useRepository.findByEmail(email)

    if (userWithSameEmail) {
      throw new UserAlreadyExistsError()
    }
    // const prismaUsersRepository = new PrismaUsersRepository()

    const user = await this.useRepository.create({
      name,
      email,
      password_hash,
      role,
    })
    return { user }
  }
}
