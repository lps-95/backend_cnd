import type { UpdateUserDTO } from '@/application/dtos/user.dto';
import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';

import type { User } from '../entities/user.entity';
import { IUserRepository } from '../repositories/user.repository';

@Injectable()
export class UserUpdateService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
  ) {}

  async updateUser(userId: string, data: UpdateUserDTO): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundException();
    }
    // Bloqueia alteração de email se necessário
    if (data.email && data.email.toLowerCase() !== user.email.toLowerCase()) {
      throw new BadRequestException('Não é permitido atualizar o email.');
    }
    const updateData: Partial<User> = {
      name: data.name ?? user.name,
      avatarUrl: data.avatarUrl ?? user.avatarUrl,
    };
    return this.userRepository.update(userId, updateData);
  }
}
