import { RefreshTokenService } from '@/infrastructure/services/refresh-token.service';
import { TokenService } from '@/infrastructure/services/token.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly refreshTokenService: RefreshTokenService,
    private readonly tokenService: TokenService,
  ) {}
  async execute(refreshToken: string) {
    const existingToken =
      await this.refreshTokenService.findByToken(refreshToken);

    if (!existingToken || !existingToken.user_id) {
      throw new UnauthorizedException('Refresh Token inválido ou expirado');
    }

    // 🔥 Garantindo que `user_id` é uma string válida
    const userId: string = existingToken.user_id;

    // Gera um novo access token
    return {
      access_token: this.tokenService.generateAccessToken(userId),
    };
  }
}
