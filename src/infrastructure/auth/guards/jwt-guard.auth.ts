// src/infrastructure/guards/jwt-auth.guard.ts
import { env } from '@/config/env';
import { JwtPayload } from '@/domain/interfaces/user.interface';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      console.error('❌ Token não fornecido');
      throw new UnauthorizedException('Token não fornecido');
    }

    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      console.error('❌ Formato de token inválido');
      throw new UnauthorizedException('Token inválido');
    }

    try {
      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: env.JWT_SECRET,
      });

      console.log(
        '🔑 Payload decodificado no JwtAuthGuard:',
        JSON.stringify(payload, null, 2),
      );

      // Garante que request.user contém as informações necessárias
      request.user = {
        id: payload.sub,
        email: payload.email,
        employees: payload.employees ?? [],
      };

      return true;
    } catch (error) {
      console.error('❌ Erro ao verificar token:', error);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
