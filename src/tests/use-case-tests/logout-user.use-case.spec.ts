// src/tests/use-case-tests/logout-user.use-case.spec.ts
import { LogoutUserUseCase } from '@/application/auth/use-cases/logout-user.use-case';
import { TokenBlacklistService } from '@/infrastructure/services/token-blacklist.service';
import { Test, TestingModule } from '@nestjs/testing';

describe('LogoutUserUseCase', () => {
  let logoutUserUseCase: LogoutUserUseCase;
  let tokenBlacklistService: TokenBlacklistService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LogoutUserUseCase, TokenBlacklistService],
    }).compile();

    logoutUserUseCase = module.get<LogoutUserUseCase>(LogoutUserUseCase);
    tokenBlacklistService = module.get<TokenBlacklistService>(
      TokenBlacklistService,
    );

    // Configura mocks para os métodos do tokenBlacklistService
    // Usamos arrow functions para evitar problemas de contexto e parâmetros não usados.
    jest
      .spyOn(tokenBlacklistService, 'addToBlacklist')
      .mockImplementation((token: string) => {
        tokenBlacklistService['blacklist'] =
          tokenBlacklistService['blacklist'] || new Set();
        tokenBlacklistService['blacklist'].add(token);
        return Promise.resolve(); // Add this line to return a Promise<void>
      });

    jest
      .spyOn(tokenBlacklistService, 'isBlacklisted')
      .mockImplementation((token: string) => {
        tokenBlacklistService['blacklist'] =
          tokenBlacklistService['blacklist'] || new Set();
        return tokenBlacklistService['blacklist'].has(token);
      });
  });

  it('deve adicionar o token à blacklist no logout', async () => {
    const token = 'fake_token';

    // Spy on the addToBlacklist method
    const addToBlacklistSpy = jest.spyOn(
      tokenBlacklistService,
      'addToBlacklist',
    );

    // Execute o caso de uso
    await expect(logoutUserUseCase.execute(token)).resolves.not.toThrow();

    // Verifique se o método addToBlacklist foi chamado com o token
    expect(addToBlacklistSpy).toHaveBeenCalledWith(token);
  });

  it('deve falhar se o token já estiver na blacklist', async () => {
    const token = 'fake_token';

    // Simula que o token já está na blacklist
    jest
      .spyOn(tokenBlacklistService, 'isBlacklisted')
      .mockImplementation(() => true);

    await expect(logoutUserUseCase.execute(token)).rejects.toThrowError(
      'Token já foi revogado.',
    );
  });
});
