import { CreateUserDTO } from '@/application/dtos/user.dto';
import { CreateUserUseCase } from '@/application/use-cases/user/create-user.use-case';
import { User } from '@/domain/entities/user.entity';
import { PasswordService } from '@/domain/services/password.service';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { InMemoryUserRepository } from '../repositories/in-memory/in-memory-user.repository';

describe('CreateUserUseCase', () => {
  let createUserUseCase: CreateUserUseCase;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserUseCase,
        UserCreationService,
        UserDomainService,
        PasswordService, // se usado pelo UserDomainService
        { provide: 'USER_REPOSITORY', useClass: InMemoryUserRepository },
      ],
    }).compile();

    createUserUseCase = module.get<CreateUserUseCase>(CreateUserUseCase);
  });

  it('deve criar um usuário com sucesso', async () => {
    const input: CreateUserDTO = {
      name: 'Anderson Lopes',
      email: 'anderson@test.com',
      password: '12345678',
      avatarUrl: 'https://exemplo.com/avatar.jpg',
    };

    const result = await createUserUseCase.execute(input);
    expect(result).toBeInstanceOf(User);
    expect(result.name).toEqual(input.name);
    expect(result.email).toEqual(input.email.toLowerCase());
  });
});
