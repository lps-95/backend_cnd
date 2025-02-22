import { LoginUserDTO } from '@/application/dtos/login-user.dto';
import { LogoutUserUseCase } from '@/application/use-cases/auth/logout-user.use-case';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import { AuthService } from '@/infrastructure/services/auth.service';

import { RefreshTokenService } from '@/infrastructure/services/refresh-token.service';
import {
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly logoutUserUseCase: LogoutUserUseCase,
    private readonly refreshTokenService: RefreshTokenService,
  ) {}

  @Post('login')
  async login(@Body() loginUserDTO: LoginUserDTO) {
    return this.authService.login(loginUserDTO.email, loginUserDTO.password);
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  async logout(@Req() request: Request) {
    try {
      const authHeader = request.headers.authorization;

      if (!authHeader) {
        throw new UnauthorizedException(
          'Nenhum token encontrado no cabeçalho.',
        );
      }

      const [, token] = authHeader.split(' ');

      if (!token) {
        throw new UnauthorizedException('Token inválido.');
      }

      await this.logoutUserUseCase.execute(token);

      return { message: 'Logout realizado com sucesso' };
    } catch (error) {
      console.error('❌ Erro no logout:', error);
      throw new UnauthorizedException('Erro ao realizar logout.');
    }
  }

  @Post('refresh')
  async refresh(@Body('refresh_token') refreshToken: string) {
    try {
      const existingToken =
        await this.refreshTokenService.findByToken(refreshToken);

      if (!existingToken) {
        throw new UnauthorizedException('Refresh Token inválido');
      }

      // 🔥 Gerar um novo access token
      const newAccessToken = this.authService.generateAccessToken(
        existingToken.user_id,
      );

      return { access_token: newAccessToken };
    } catch (error) {
      console.error('❌ Erro ao renovar o token:', error);
      throw new UnauthorizedException('Erro ao renovar o token.');
    }
  }
}
