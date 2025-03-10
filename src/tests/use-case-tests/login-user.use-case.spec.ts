/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/unbound-method */
// src/tests/use-case-tests/login-user.use-case.spec.ts
import { LoginUserUseCase } from '@/application/auth/use-cases/login-user.use-case';

import { InvalidCredentialsException } from '@/application/auth/exceptions/invalid-credentials.exception';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { UsersService } from '@/infrastructure/services/user.service';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { InMemoryUserRepository } from '../../infrastructure/database/in-memory/in-memory-user.repository';
import { UserFactory } from '../factories/user-factory';

describe('LoginUserUseCase', () => {
  let loginUserUseCase: LoginUserUseCase;
  let jwtService: JwtService;
  let inMemoryUserRepository: InMemoryUserRepository;
  let userDomainServiceMock: Partial<UserDomainService>;

  beforeEach(async () => {
    // Cria um mock para o UserDomainService, ignorando parâmetros não usados
    userDomainServiceMock = {
      validatePassword: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginUserUseCase,
        {
          provide: UsersService,
          useFactory: (
            userRepository: InMemoryUserRepository,
            userDomainService: UserDomainService,
          ) => new UsersService(userRepository, userDomainService),
          inject: ['USER_REPOSITORY', UserDomainService],
        },
        { provide: 'USER_REPOSITORY', useClass: InMemoryUserRepository },
        { provide: UserDomainService, useValue: userDomainServiceMock },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn((_payload, _options) => 'fake_token'),
          },
        },
      ],
    }).compile();

    loginUserUseCase = module.get<LoginUserUseCase>(LoginUserUseCase);
    jwtService = module.get<JwtService>(JwtService);
    inMemoryUserRepository =
      module.get<InMemoryUserRepository>('USER_REPOSITORY');
  });

  it('deve autenticar um usuário válido', async () => {
    const email = 'teste@teste.com';
    const password = '12345678';

    // Cria um usuário com senha já hasheada
    const user = await UserFactory.createUserWithHash({ email, password });
    await inMemoryUserRepository.save(user);

    // Configura o mock para retornar true na validação da senha
    (userDomainServiceMock.validatePassword as jest.Mock).mockResolvedValue(
      true,
    );

    const result = await loginUserUseCase.execute(email, password);
    expect(result).toHaveProperty('accessToken');
    expect(result).toHaveProperty('refreshToken');
  });

  it('deve gerar um token JWT após login', async () => {
    const email = 'teste@teste.com';
    const password = '123456';

    const user = await UserFactory.createUserWithHash({ email, password });
    await inMemoryUserRepository.save(user);

    jest.spyOn(jwtService, 'sign');

    // Configura o mock para retornar true na validação da senha
    (userDomainServiceMock.validatePassword as jest.Mock).mockResolvedValue(
      true,
    );

    const result = await loginUserUseCase.execute(email, password);
    expect(result).toHaveProperty('accessToken');
    expect(jwtService.sign).toHaveBeenCalledTimes(2);
  });

  it('deve falhar se o usuário não existir', async () => {
    await expect(
      loginUserUseCase.execute('inexistente@teste.com', '123456'),
    ).rejects.toThrow(InvalidCredentialsException);
  });

  it('deve falhar se a senha for incorreta', async () => {
    const email = 'teste@teste.com';
    const password = '123456';
    const wrongPassword = 'wrong_password';

    const user = await UserFactory.createUserWithHash({ email, password });
    await inMemoryUserRepository.save(user);

    // Configura o mock para retornar false na validação da senha
    (userDomainServiceMock.validatePassword as jest.Mock).mockResolvedValue(
      false,
    );

    await expect(
      loginUserUseCase.execute(email, wrongPassword),
    ).rejects.toThrow(InvalidCredentialsException);
  });
});
