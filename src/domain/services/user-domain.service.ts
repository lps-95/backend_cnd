import { UserAlreadyExistsException } from '@/application/exceptions/user/user-already-exists-exception';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { Inject, Injectable } from '@nestjs/common';
import { PasswordService } from './password.service';

@Injectable()
export class UserDomainService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async createUser(
    name: string,
    email: string,
    password: string,
  ): Promise<User> {
    const normalizedEmail = email.toLowerCase();
    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }

    const hashedPassword = await this.passwordService.hashPassword(password);
    return User.create({
      name,
      email: normalizedEmail,
      passwordHash: hashedPassword,
    });
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return this.passwordService.comparePassword(password, user.passwordHash);
  }
}
