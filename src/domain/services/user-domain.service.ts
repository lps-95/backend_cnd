import { UserAlreadyExistsException } from '@/application/exceptions/user/user-already-exists-exception';
import { Inject, Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { IUserRepository } from '../repositories/user.repository';
import { Email } from '../value-objects/email.vo';
import { PasswordService } from './password.service';

@Injectable()
export class UserDomainService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService, // Novo serviço para gerenciar senhas
  ) {}

  async createUser(
    name: string,
    email: string,
    password: string,
  ): Promise<User> {
    const userEmail = new Email(email);
    const userPassword = await this.passwordService.hashPassword(password);

    const existingUser = await this.userRepository.findByEmail(userEmail.value);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }

    return this.userRepository.save(
      User.create(name, userEmail.value, userPassword),
    );
  }

  validatePassword(user: User, password: string): Promise<boolean> {
    return this.passwordService.comparePassword(password, user.passwordHash);
  }
}
