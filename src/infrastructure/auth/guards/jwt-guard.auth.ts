// src/infrastructure/guards/jwt-auth.guard.ts
import { env } from '@/config/env';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;
    console.log('🔎 JwtAuthGuard - Headers:', request.headers);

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
      const payload = this.jwtService.verify(token, {
        secret: env.JWT_SECRET || 'meu_segredo_super_seguro',
      });
      console.log('🔑 JwtAuthGuard - Payload decodificado:', payload);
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
