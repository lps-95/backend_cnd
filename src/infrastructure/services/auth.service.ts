import { LoginUserUseCase } from '@/application/use-cases/auth/login-user.use-case';
import { LogoutUserUseCase } from '@/application/use-cases/auth/logout-user.use-case';
import { RefreshTokenUseCase } from '@/application/use-cases/auth/refresh-token.use-case';
import { TokenService } from '@/infrastructure/services/token.service';

import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    private readonly authenticateUserUseCase: LoginUserUseCase,
    private readonly logoutUserUseCase: LogoutUserUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    @Inject(TokenService)
    private readonly tokenService: TokenService,
  ) {}

  async login(email: string, password: string) {
    return this.authenticateUserUseCase.execute(email, password);
  }

  async logout(token: string) {
    return this.logoutUserUseCase.execute(token);
  }

  async refresh(refreshToken: string) {
    return this.refreshTokenUseCase.execute(refreshToken);
  }

  generateAccessToken(userId: string): string {
    return this.tokenService.generateAccessToken(userId);
  }
}
