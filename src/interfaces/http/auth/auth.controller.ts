// src/interfaces/http/auth/auth.controller.ts
import { LoginUserDTO } from '@/application/auth/dtos/login-user.dto';
import { RefreshTokenDTO } from '@/application/auth/dtos/refresh-token.dto';
import { Public } from '@/infrastructure/auth/decorators/public.decorator';
import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';
import { AuthService } from '@/infrastructure/services/auth.service';
import {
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
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Public()
  @ApiOperation({ summary: 'Autentica um usuário e retorna um token JWT' })
  @ApiResponse({ status: 200, description: 'Usuário autenticado com sucesso.' })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas.' })
  @ApiBody({ type: LoginUserDTO })
  async login(@Body() loginDto: LoginUserDTO) {
    return this.authService.login(loginDto.email, loginDto.password);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Renova o access token usando o refresh token' })
  @ApiResponse({ status: 200, description: 'Token renovado com sucesso.' })
  @ApiBody({ type: RefreshTokenDTO })
  async refresh(@Body() refreshDto: RefreshTokenDTO) {
    return this.authService.refresh(refreshDto.refreshToken);
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  @ApiOperation({ summary: 'Realiza o logout do usuário' })
  @ApiResponse({ status: 200, description: 'Logout realizado com sucesso.' })
  async logout(@Req() req: Request) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Token não fornecido');
    }
    const [, token] = authHeader.split(' ');
    return this.authService.logout(token);
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  @ApiOperation({ summary: 'Realiza o logout do usuário' })
  @ApiResponse({ status: 200, description: 'Logout realizado com sucesso.' })
  async logout2(@Req() req: Request) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Token não fornecido');
    }
    const [, token] = authHeader.split(' ');
    return this.authService.logout(token);
  }
}
