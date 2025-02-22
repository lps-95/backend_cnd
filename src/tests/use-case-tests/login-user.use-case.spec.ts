/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/unbound-method */
// src/tests/use-case-tests/login-user.use-case.spec.ts
import { InvalidCredentialsException } from '@/application/exceptions/auth/invalid-credentials.exception';
import { LoginUserUseCase } from '@/application/use-cases';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { UsersService } from '@/infrastructure/services/user.service';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UserFactory } from '../factories/user-factory';
import { InMemoryUserRepository } from '../repositories/in-memory/in-memory-user.repository';

describe('LoginUserUseCase', () => {
  let loginUserUseCase: LoginUserUseCase;
  let jwtService: JwtService;
  let moduleRef: TestingModule;

  // Mock mínimo para UserDomainService (não usado no fluxo de login)
  const userDomainServiceMock = {
    createUser: jest.fn(),
    validatePassword: jest.fn(),
  } as unknown as UserDomainService;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [
        LoginUserUseCase,
        {
          provide: UsersService,
          useFactory: (userRepository: InMemoryUserRepository) => {
            return new UsersService(userRepository, userDomainServiceMock);
          },
          inject: ['USER_REPOSITORY'],
        },
        { provide: 'USER_REPOSITORY', useClass: InMemoryUserRepository },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn((_payload, _options) => 'fake_token'),
          },
        },
      ],
    }).compile();

    loginUserUseCase = moduleRef.get<LoginUserUseCase>(LoginUserUseCase);
    jwtService = moduleRef.get<JwtService>(JwtService);
  });

  it('deve autenticar um usuário válido', async () => {
    const email = 'teste@teste.com';
    const password = '12345678';

    const user = await UserFactory.createUserWithHash({ email, password });
    const userRepository =
      moduleRef.get<InMemoryUserRepository>('USER_REPOSITORY');
    await userRepository.save(user);

    const result = await loginUserUseCase.execute(email, password);
    expect(result).toHaveProperty('access_token');
    expect(result).toHaveProperty('refresh_token');
  });

  it('deve gerar um token JWT após login', async () => {
    const email = 'teste@teste.com';
    const password = '123456';

    const user = await UserFactory.createUserWithHash({ email, password });
    const userRepository =
      moduleRef.get<InMemoryUserRepository>('USER_REPOSITORY');
    await userRepository.save(user);

    // Apenas fazemos o spy sem reatribuir a implementação, pois o método sign já é uma arrow function.
    jest.spyOn(jwtService, 'sign');

    const result = await loginUserUseCase.execute(email, password);
    expect(result).toHaveProperty('access_token');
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
    const userRepository =
      moduleRef.get<InMemoryUserRepository>('USER_REPOSITORY');
    await userRepository.save(user);

    await expect(
      loginUserUseCase.execute(email, wrongPassword),
    ).rejects.toThrow(InvalidCredentialsException);
  });
});
