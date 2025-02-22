import { env } from '@/config/env';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  generateAccessToken(userId: string): string {
    return this.jwtService.sign(
      { sub: userId },
      { secret: env.JWT_SECRET || 'SECRET_KEY', expiresIn: '1h' },
    );
  }
}
