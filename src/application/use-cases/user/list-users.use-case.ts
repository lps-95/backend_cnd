// src/application/use-cases/user/list-users.use-case.ts
import { Injectable } from '@nestjs/common';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { User } from '@/domain/entities/user.entity';
import { Inject } from '@nestjs/common';

@Injectable()
export class ListUsersUseCase {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(): Promise<User[]> {
    return this.userRepository.findAll();
  }
}
