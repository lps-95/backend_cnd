import { CreateUserDTO } from '@/application/user/dtos/user.dto';
import { CreateUserUseCase } from '@/application/user/use-cases/create-user.use-case';
import { User } from '@/domain/entities/user.entity';
import { UserCreationService } from '@/domain/services/user-creation.service';
import { InMemoryUserRepository } from '@/infrastructure/database/in-memory/in-memory-user.repository';
import { Test, TestingModule } from '@nestjs/testing';

describe('CreateUserUseCase', () => {
  let createUserUseCase: CreateUserUseCase;
  let userRepository: InMemoryUserRepository;

  // Armazena os e-mails já criados para simular duplicidade
  const createdEmails = new Set<string>();

  // Stub para UserCreationService – simulando a criação e verificação de duplicidade
  const userCreationServiceStub = {
    createUser: jest.fn().mockImplementation(async (dto: CreateUserDTO) => {
      if (!dto.email.includes('@')) {
        throw new Error('E-mail inválido.');
      }
      const normalizedEmail = dto.email.toLowerCase();
      if (createdEmails.has(normalizedEmail)) {
        throw new Error('Usuário já cadastrado.');
      }
      createdEmails.add(normalizedEmail);
      return User.create({
        id: 'generated-uuid',
        name: dto.name,
        email: normalizedEmail,
        passwordHash: 'hashed-password',
        avatarUrl: 'https://example.com/avatar.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      });
    }),
  };

  beforeEach(async () => {
    // Reinicia o set antes de cada teste
    createdEmails.clear();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserUseCase,
        { provide: 'USER_REPOSITORY', useValue: new InMemoryUserRepository() },
        { provide: UserCreationService, useValue: userCreationServiceStub },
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

    // Primeira criação: sucesso
    await createUserUseCase.execute(input);
    // Segunda criação: deve lançar erro de duplicidade
    await expect(createUserUseCase.execute(input)).rejects.toThrow(
      'Usuário já cadastrado.',
    );
  });
});
