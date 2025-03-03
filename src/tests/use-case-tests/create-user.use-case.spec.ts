import { CreateUserDTO } from '@/application/dtos/user.dto';
import { CreateUserUseCase } from '@/application/use-cases/user/create-user.use-case';
import { User } from '@/domain/entities/user.entity';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { InMemoryUserRepository } from '@/tests/repositories/in-memory/in-memory-user.repository';
import { Test, TestingModule } from '@nestjs/testing';

describe('CreateUserUseCase', () => {
  let createUserUseCase: CreateUserUseCase;
  let userRepository: InMemoryUserRepository;

  beforeEach(async () => {
    userRepository = new InMemoryUserRepository();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserUseCase,
        UserCreationService,
        { provide: 'USER_REPOSITORY', useValue: userRepository },
      ],
    }).compile();

    createUserUseCase = module.get<CreateUserUseCase>(CreateUserUseCase);
  });

  it('deve criar um usuário com sucesso', async () => {
    const input: CreateUserDTO = {
      name: 'Anderson Lopes',
      email: 'anderson@test.com',
      password: '12345678',
    };

    const result = await createUserUseCase.execute(input);
    expect(result).toBeInstanceOf(User);
    expect(result.name).toEqual(input.name);
    expect(result.email).toEqual(input.email.toLowerCase());
  });

  it('deve falhar ao criar usuário com e-mail inválido', async () => {
    const input: CreateUserDTO = {
      name: 'Invalid User',
      email: 'invalid-email',
      password: '12345678',
    };
    await expect(createUserUseCase.execute(input)).rejects.toThrow(
      'E-mail inválido.',
    );
  });

  it('deve falhar ao criar usuário duplicado', async () => {
    const input: CreateUserDTO = {
      name: 'Duplicate User',
      email: 'duplicate@test.com',
      password: '12345678',
    };
    await createUserUseCase.execute(input);
    await expect(createUserUseCase.execute(input)).rejects.toThrow(
      'Usuário já existe.',
    );
  });
});
