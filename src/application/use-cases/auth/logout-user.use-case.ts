// src/application/use-cases/auth/logout-user.use-case.ts
import { TokenBlacklistService } from '@/infrastructure/services/token-blacklist.service';
import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class LogoutUserUseCase {
  constructor(private readonly tokenBlacklistService: TokenBlacklistService) {}

  async execute(token: string): Promise<void> {
    if (this.tokenBlacklistService.isBlacklisted(token)) {
      throw new BadRequestException('Token já foi revogado.');
    }
    await this.tokenBlacklistService.addToBlacklist(token);
  }
}
