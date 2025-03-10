// src/application/use-cases/auth/refresh-token.use-case.ts
import { IUserRepository } from '@/domain/repositories/user.repository';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject('REFRESH_TOKEN_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // Verifica e decodifica o refresh token
      const decoded = this.jwtService.verify<{ sub: string; email: string }>(
        refreshToken,
      );
      const user = await this.userRepository.findById(decoded.sub);
      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado.');
      }
      // Gera um novo access token
      const payload = { sub: user.id, email: user.email };
      const newAccessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
      return { accessToken: newAccessToken };
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado.');
    }
  }
}
