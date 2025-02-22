// src/infrastructure/services/user.service.ts
import { UpdateUserDTO } from '@/application/dtos/user.dto';
import { CreateUserDTO } from '@/application/dtos/user.interface';
import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly userDomainService: UserDomainService,
  ) {}

  async createUser(data: CreateUserDTO): Promise<User> {
    // Delegar a criação para o UserDomainService e depois salvar via repositório
    return this.userDomainService.createUser(
      data.name,
      data.email,
      data.password,
    );
  }
  async findByEmail(email: string): Promise<User | null> {
    const emailNormalized = email.toLowerCase();
    return this.userRepository.findByEmail(emailNormalized);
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
