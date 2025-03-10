import { UpdateUserDTO } from '@/application/user/dtos/user.dto';
import { UserAlreadyExistsException } from '@/application/user/exceptions/user-already-exists-exception';
import { CreateUserDTO } from '@/domain/interfaces/user.interface';

import { UserNotFoundException } from '@/application/user/exceptions/user-not-found.exception';
import { User } from '@/domain/entities/user.entity';

import type { IUserRepository } from '@/domain/repositories/user.repository';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,

    private readonly userDomainService: UserDomainService, // ✅ Corrigido: Garantindo que o serviço esteja sendo injetado corretamente
  ) {}

  async createUser(data: CreateUserDTO): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }
    return this.userDomainService.createUser(data);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email.toLowerCase());
  }

  async updateUser(userId: string, data: UpdateUserDTO): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundException();
    }

    const updateData: Partial<User> = {
      name: data.name ?? user.name,
      avatarUrl: data.avatarUrl ?? user.avatarUrl,
      updatedAt: new Date(),
    };

    return this.userRepository.update(userId, updateData);
  }
}
