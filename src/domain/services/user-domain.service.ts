import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { UserAlreadyExistsException } from '@/application/user/exceptions/user-already-exists-exception';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { Inject, Injectable } from '@nestjs/common';
import type { User } from '../entities/user.entity';
import { PasswordService } from './password.service';

@Injectable()
export class UserDomainService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async createUser(data: CreateUserDTO): Promise<User> {
    const normalizedEmail = data.email.toLowerCase();
    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }

    // Em vez de apenas criar a entidade, chame o repositório para persistir o usuário.
    return this.userRepository.create(data);
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return this.passwordService.comparePassword(password, user.passwordHash);
  }
}
