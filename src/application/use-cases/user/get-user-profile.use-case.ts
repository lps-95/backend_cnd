import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import type { User } from '@/domain/entities/user.entity';
import type { IUserRepository } from '@/domain/repositories/user.repository';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class GetUserProfileUseCase {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository, // Agora injetamos o repositório
  ) {}

  async execute(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundException();
    }
    return user;
  }
}
