// src/use-cases/get-user-profile/get-user-profile-use-case.ts

import { UsersRepository } from '@/repositories/user/users-repository'
import { UserNotFoundError } from '../errors/user-not-found-error'

interface UserProfileResponse {
  id: string
  name: string | null
  email: string
  avatar_url: string | null
  created_at: Date
  updated_at: Date
}

export class GetUserProfileUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute(userId: string): Promise<UserProfileResponse> {
    const user = await this.usersRepository.findById(userId)
    if (!user) {
      throw new UserNotFoundError()
    }
    // Retira informações sensíveis, como password_hash
    const { password_hash, deleted_at, ...profile } = user
    return profile
  }
}
