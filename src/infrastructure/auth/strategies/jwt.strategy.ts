/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { env } from '@/config/env';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import {
  ExtractJwt,
  JwtFromRequestFunction,
  Strategy,
  StrategyOptions,
} from 'passport-jwt';
import type { JwtPayload } from '../../../application/dtos/user.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    if (!env.JWT_SECRET) {
      throw new Error(
        '❌ JWT_SECRET não foi definido! Verifique suas variáveis de ambiente.',
      );
    }
    const jwtFromRequest: JwtFromRequestFunction =
      ExtractJwt.fromAuthHeaderAsBearerToken();
    const options: StrategyOptions = {
      jwtFromRequest,
      ignoreExpiration: false,
      secretOrKey: env.JWT_SECRET, // Lembre de usar uma variável de ambiente em produção
    };
    // Se o ESLint continuar reclamando, desabilite a regra nessa linha:

    super(options);
  }

  validate(payload: JwtPayload) {
    if (!payload || !payload.sub) {
      throw new UnauthorizedException('Token inválido');
    }

    return {
      userId: payload.sub,
      email: payload.email,
      roles: payload.employees ?? [],
    };
  }
}
