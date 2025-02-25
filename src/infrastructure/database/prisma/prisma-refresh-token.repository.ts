// src/infrastructure/database/prisma/prisma-refresh-token.repository.ts
import { RefreshToken } from '@/domain/entities/refresh-token.entity';
import { IRefreshTokenRepository } from '@/domain/repositories/refresh-token.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: string;
    token: string;
    expiresAt: Date;
  }): Promise<RefreshToken> {
    const created = await this.prisma.refreshToken.create({
      data: {
        user_id: data.userId,
        token: data.token,
        expires_at: data.expiresAt,
      },
    });
    return RefreshToken.create(
      created.id,
      created.user_id,
      created.token,
      created.expires_at,
    );
  }

  async findByToken(token: string): Promise<RefreshToken | null> {
    const found = await this.prisma.refreshToken.findUnique({
      where: { token },
    });
    if (!found) return null;
    return RefreshToken.create(
      found.id,
      found.user_id,
      found.token,
      found.expires_at,
    );
  }

  async delete(token: string): Promise<void> {
    await this.prisma.refreshToken.delete({
      where: { token },
    });
  }
}
