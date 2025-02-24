// src/interfaces/http/auth/auth.controller.ts
import { ForgotPasswordDTO } from '@/application/dtos/forgot-password.dto';
import { LoginUserDTO } from '@/application/dtos/login-user.dto';
import { ResetPasswordDTO } from '@/application/dtos/reset-password.dto';
import { UserNotFoundException } from '@/application/exceptions/user/user-not-found.exception';
import { LogoutUserUseCase } from '@/application/use-cases/auth/logout-user.use-case';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import { AuthService } from '@/infrastructure/services/auth.service';
import { PasswordRecoveryService } from '@/infrastructure/services/password-recovery.service';
import { RefreshTokenService } from '@/infrastructure/services/refresh-token.service';
import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly logoutUserUseCase: LogoutUserUseCase,
    private readonly refreshTokenService: RefreshTokenService,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'Realiza o login do usuário' })
  @ApiResponse({ status: 200, description: 'Usuário autenticado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  @ApiResponse({ status: 401, description: 'Credenciais incorretas.' })
  @ApiBody({ type: LoginUserDTO })
  async login(@Body() loginUserDTO: LoginUserDTO) {
    return this.authService.login(loginUserDTO.email, loginUserDTO.password);
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  @ApiOperation({ summary: 'Realiza o logout do usuário' })
  @ApiResponse({ status: 200, description: 'Logout realizado com sucesso.' })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado ou token inválido.',
  })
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
      console.error('Erro no logout:', error);
      throw new UnauthorizedException('Erro ao realizar logout.');
    }
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Renova o access token usando o refresh token' })
  @ApiResponse({ status: 200, description: 'Token renovado com sucesso.' })
  @ApiResponse({
    status: 400,
    description: 'Refresh token inválido ou ausente.',
  })
  @ApiResponse({ status: 401, description: 'Usuário não autorizado.' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refresh_token: { type: 'string', example: 'seu_refresh_token_aqui' },
      },
      required: ['refresh_token'],
    },
  })
  async refresh(@Body('refresh_token') refreshToken: string) {
    try {
      const existingToken =
        await this.refreshTokenService.findByToken(refreshToken);
      if (!existingToken) {
        throw new UnauthorizedException('Refresh Token inválido');
      }
      const newAccessToken = this.authService.generateAccessToken(
        existingToken.user_id,
      );
      return { access_token: newAccessToken };
    } catch (error) {
      console.error('Erro ao renovar o token:', error);
      throw new UnauthorizedException('Erro ao renovar o token.');
    }
  }
}

// Controller para recuperação de senha (Forgot Password)
@ApiTags('Auth')
@Controller('auth')
export class ForgotPasswordController {
  constructor(private readonly recoveryService: PasswordRecoveryService) {}

  @Post('forgot-password')
  @ApiOperation({ summary: 'Inicia o processo de recuperação de senha' })
  @ApiResponse({
    status: 200,
    description: 'Link de recuperação enviado para o e-mail.',
  })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  @ApiBody({ type: ForgotPasswordDTO })
  async forgotPassword(@Body() data: ForgotPasswordDTO) {
    const success = await this.recoveryService.initiateRecovery(data.email);
    if (!success) {
      throw new UserNotFoundException();
    }
    return { message: 'Link de recuperação enviado para o seu e-mail.' };
  }
}

// Controller para redefinição de senha (Reset Password)
@ApiTags('Auth')
@Controller('auth')
export class ResetPasswordController {
  constructor(private readonly recoveryService: PasswordRecoveryService) {}

  @Post('reset-password')
  @ApiOperation({ summary: 'Redefine a senha do usuário' })
  @ApiResponse({ status: 200, description: 'Senha atualizada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Token inválido ou expirado.' })
  @ApiBody({ type: ResetPasswordDTO })
  async resetPassword(@Body() data: ResetPasswordDTO) {
    const updated = await this.recoveryService.resetPassword(
      data.token,
      data.newPassword,
    );
    if (!updated) {
      throw new BadRequestException('Token inválido ou expirado.');
    }
    return { message: 'Senha atualizada com sucesso.' };
  }
}
