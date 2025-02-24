// src/infrastructure/controllers/auth/google-auth.controller.ts
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

@ApiTags('Auth - Google')
@Controller('auth')
export class GoogleAuthController {
  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Redireciona para o login com Google' })
  async googleAuth() {
    // O redirecionamento é feito pelo Passport
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Callback do Google para autenticação' })
  async googleAuthRedirect(@Req() req: Request) {
    // Await dummy para satisfazer a regra do ESLint
    await Promise.resolve();
    return {
      message: 'Usuário autenticado com sucesso via Google',
      user: req.user,
    };
  }
}
