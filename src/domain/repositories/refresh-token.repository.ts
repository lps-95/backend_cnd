// src/domain/repositories/refresh-token.repository.ts

import type { RefreshToken } from '../entities/refresh-token.entity';

export interface IRefreshTokenRepository {
  create(data: {
    userId: string;
    token: string;
    expiresAt: Date;
  }): Promise<RefreshToken>;
  findByToken(token: string): Promise<RefreshToken | null>;
  delete(token: string): Promise<void>;
}
