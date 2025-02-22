import { CreateUserDTO } from '@/application/dtos/user.dto';
import { UserAlreadyExistsException } from '@/application/exceptions/user/user-already-exists-exception';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class UserCreationService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly userDomainService: UserDomainService,
  ) {}

  async createUser(data: CreateUserDTO): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }

    // Cria o usuário usando a lógica de domínio
    const user = await this.userDomainService.createUser(
      data.name,
      data.email,
      data.password,
    );

    // Persiste o usuário no repositório
    return this.userRepository.save(user);
  }
}
