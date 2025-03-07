import { JwtPayload } from '@/domain/interfaces/user.interface'; // ajuste o caminho conforme necessário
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
      // Verifica e decodifica o token com a tipagem correta
      const payload = this.jwtService.verify<JwtPayload>(token);

      // Mapeia "sub" para "id" para atender à tipagem esperada
      request.user = {
        id: payload.sub,
        email: payload.email,
        employees: payload.employees ?? [],
      };

      return true;
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
  }
}
