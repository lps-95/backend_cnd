import { UserNotFoundException } from '@/application/user/exceptions/user-not-found.exception';

import { PasswordService } from '@/domain/services/password.service';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { UsersService } from '@/infrastructure/services/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { InMemoryUserRepository } from '../../infrastructure/database/in-memory/in-memory-user.repository';
import { UserFactory } from '../factories/user-factory';

describe('Update User Service', () => {
  let usersService: UsersService;
  let usersRepository: InMemoryUserRepository;
  let createdUserId: string;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        UserDomainService,
        PasswordService,
        {
          provide: 'USER_REPOSITORY',
          useClass: InMemoryUserRepository,
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
    usersRepository = module.get<InMemoryUserRepository>('USER_REPOSITORY');

    // Cria um usuário inicial para os testes
    const user = UserFactory.createUser();
    if (!user.id) {
      throw new Error('User ID is not defined');
    }
    createdUserId = user.id;
    await usersRepository.save(user);
  });

  it('Should update user profile', async () => {
    const updatedUser = await usersService.updateUser(createdUserId, {
      name: 'Novo Nome',
    });

    expect(updatedUser).toHaveProperty('id', createdUserId);
    expect(updatedUser.name).toBe('Novo Nome');
    expect(updatedUser.updatedAt.getTime()).toBeGreaterThanOrEqual(
      updatedUser.createdAt.getTime(),
    );
  });

  it('Should throw an error if user does not exist', async () => {
    await expect(
      usersService.updateUser('non-existing-id', { name: 'Teste' }),
    ).rejects.toThrow(UserNotFoundException);
  });
});
