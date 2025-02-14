// src/use-cases/get-user-profile/get-user-profile-use-case.ts

import { UsersRepository } from '@/domain/user/repositories/users-repository'
import type { User } from '@prisma/client'
import { ResourceNotFoundError } from '../../errors/resource-not-found-error'

interface GetUserProfileUSeCaseRequest {
  userId: string
}

interface GetUserProfileUSeCaseResponse {
  user: User
}

export class GetUserProfileUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    userId,
  }: GetUserProfileUSeCaseRequest): Promise<GetUserProfileUSeCaseResponse> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new ResourceNotFoundError()
    }

    return { user }
  }
}
