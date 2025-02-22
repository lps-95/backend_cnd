// src/tests/use-case-tests/get-user-profile.use-case.spec.ts
import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import { GetUserProfileUseCase } from '@/application/use-cases/user/get-user-profile.use-case';
import { User } from '@/domain/entities/user.entity';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { Test, TestingModule } from '@nestjs/testing';
import { InMemoryUserRepository } from '../repositories/in-memory/in-memory-user.repository';

describe('GetUserProfileUseCase', () => {
  let getUserProfileUseCase: GetUserProfileUseCase;
  let userRepository: InMemoryUserRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetUserProfileUseCase,
        { provide: 'USER_REPOSITORY', useClass: InMemoryUserRepository },
      ],
    }).compile();

    getUserProfileUseCase = module.get<GetUserProfileUseCase>(
      GetUserProfileUseCase,
    );
    userRepository = module.get<IUserRepository>(
      'USER_REPOSITORY',
    ) as InMemoryUserRepository;
  });

  it('deve retornar um usuário existente', async () => {
    // Cria e salva um usuário no repositório in-memory
    const user: User = User.create(
      'Anderson Lopes',
      'anderson@test.com',
      '12345678',
      'https://exemplo.com/avatar.jpg',
    );
    await userRepository.save(user);

    const result = await getUserProfileUseCase.execute(user.id);
    expect(result).toBeInstanceOf(User);
    expect(result.id).toEqual(user.id);
  });

  it('deve lançar NotFoundException se o usuário não existir', async () => {
    await expect(
      getUserProfileUseCase.execute('non-existent-id'),
    ).rejects.toThrow(UserNotFoundException);
  });
});
