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
    private readonly tokenBlacklistService: TokenBlacklistService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      console.error('❌ Nenhum token enviado no cabeçalho Authorization');
      throw new UnauthorizedException('Token não fornecido');
    }

    // Verifica se o header começa com "Bearer "
    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      console.error('❌ Formato do token inválido');
      throw new UnauthorizedException('Token inválido');
    }

    if (this.tokenBlacklistService.isBlacklisted(token)) {
      console.error('⛔ Token revogado');
      throw new UnauthorizedException('Token inválido');
    }

    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      if (!payload.sub) {
        console.error('❌ Token sem um ID válido');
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
