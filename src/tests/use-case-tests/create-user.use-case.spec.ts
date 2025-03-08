import { Test, TestingModule } from '@nestjs/testing';
import { CreateUserUseCase } from '@/application/use-cases/user/create-user.use-case';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { InMemoryUserRepository } from '@/tests/repositories/in-memory/in-memory-user.repository';
import { CreateUserDTO } from '@/application/dtos/user.dto';
import { User } from '@/domain/entities/user.entity';
import { UserDomainService } from '@/domain/services/user-domain.service';

describe('CreateUserUseCase', () => {
  let createUserUseCase: CreateUserUseCase;
  let userRepository: InMemoryUserRepository;

  // Stub para UserDomainService – usando a factory para simular a criação do usuário
  const userDomainServiceStub = {
    createUser: jest
      .fn()
      .mockImplementation(
        async (name: string, email: string, _password: string) => {
          if (!email.includes('@')) {
            throw new Error('E-mail inválido.');
          }
          // Retorna um usuário dummy; em produção, a lógica de duplicidade é feita no use case ou no repositório
          return User.create({
            id: 'generated-uuid',
            name,
            email: email.toLowerCase(),
            passwordHash: 'hashed-password',
            avatarUrl: 'https://example.com/avatar.jpg',
            createdAt: new Date(),
            updatedAt: new Date(),
            deletedAt: null,
          });
        },
      ),
  };

  beforeEach(async () => {
    userRepository = new InMemoryUserRepository();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserUseCase,
        UserCreationService,
        { provide: 'USER_REPOSITORY', useValue: userRepository },
        { provide: UserDomainService, useValue: userDomainServiceStub },
      ],
    }).compile();

    createUserUseCase = module.get<CreateUserUseCase>(CreateUserUseCase);
  });

  it('deve criar um usuário com sucesso', async () => {
    // Você pode definir os dados manualmente ou até usar a factory para comparar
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

    // Primeira criação: sucesso
    await createUserUseCase.execute(input);
    // Segunda criação: a lógica de duplicidade deve lançar o erro
    await expect(createUserUseCase.execute(input)).rejects.toThrow(
      'Usuário já cadastrado.',
    );
  });
});
