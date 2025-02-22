import { JwtPayload } from '@/application/dtos/user.interface';
import { TokenBlacklistService } from '@/infrastructure/services/token-blacklist.service';

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly tokenBlacklistService: TokenBlacklistService, // ✅ Injeção correta
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      console.error(
        '❌ Erro: Nenhum token foi enviado no cabeçalho Authorization',
      );
      throw new UnauthorizedException('Token não fornecido');
    }

    const [, token] = authHeader.split(' ');

    if (!token) {
      console.error('❌ Erro: Nenhum token foi encontrado após "Bearer"');
      throw new UnauthorizedException('Token inválido');
    }

    // 🚀 Verifica se o token está na blacklist
    if (this.tokenBlacklistService.isBlacklisted(token)) {
      // ✅ Uso correto da injeção
      console.error('⛔ Token foi revogado e não pode ser usado.');
      throw new UnauthorizedException('Token inválido.');
    }

    try {
      console.log('🔍 Token recebido:', token);
      const payload = this.jwtService.verify<JwtPayload>(token);
      console.log('✅ Token verificado com sucesso:', payload);

      if (!payload.sub) {
        console.error('❌ Erro: Payload do token não contém um ID válido.');
        throw new UnauthorizedException('Token inválido');
      }

      request.user = {
        id: payload.sub,
        email: payload.email,
        employees: payload.employees ?? [],
      };
      return true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JSON.stringify(error);
      console.error('❌ Erro ao verificar JWT:', errorMessage);
      throw new UnauthorizedException('Token inválido');
    }
  }
}
