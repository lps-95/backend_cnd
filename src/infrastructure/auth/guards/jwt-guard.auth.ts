// src/infrastructure/guards/jwt-auth.guard.ts
import { JwtPayload } from '@/domain/interfaces/user.interface';
import { env } from '@/config/env';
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
      throw new UnauthorizedException('Token não fornecido');
    }
    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token inválido');
    }
    try {
      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: env.JWT_SECRET,
      });
      // Atribui o payload à propriedade user da request
      request.user = {
        id: payload.sub,
        email: payload.email,
        employees: payload.employees ?? [],
      };
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
