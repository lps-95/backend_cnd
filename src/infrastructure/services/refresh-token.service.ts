import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { addDays } from 'date-fns';

@Injectable()
export class RefreshTokenService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user_id: string, token: string) {
    return await this.prisma.refreshToken.create({
      data: {
        user_id,
        token,
        expires_at: addDays(new Date(), 7), // Expira em 7 dias
      },
    });
  }

  async findByToken(token: string): Promise<{ user_id: string } | null> {
    return await this.prisma.refreshToken.findUnique({
      where: { token },
      select: { user_id: true }, // 🔥 Retorna apenas o necessário
    });
  }

  async delete(user_id: string) {
    return await this.prisma.refreshToken.deleteMany({
      where: { user_id },
    });
  }
}
