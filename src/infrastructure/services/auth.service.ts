// src/infrastructure/services/auth.service.ts
import { LoginUserUseCase } from '@/application/auth/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '@/application/auth/use-cases/logout-user.use-case';
import { RefreshTokenUseCase } from '@/application/auth/use-cases/refresh-token.use-case';

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly logoutUserUseCase: LogoutUserUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    return this.loginUserUseCase.execute(email, password);
  }

  async logout(token: string) {
    return this.logoutUserUseCase.execute(token);
  }

  async refresh(refreshToken: string) {
    return this.refreshTokenUseCase.execute(refreshToken);
  }

  generateAccessToken(userId: string): string {
    const payload = { sub: userId };
    return this.jwtService.sign(payload, { expiresIn: '1h' });
  }
}
