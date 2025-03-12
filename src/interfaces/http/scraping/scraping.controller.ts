import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { IUser } from '@/domain/interfaces/user.interface';

import { CurrentUser } from '@/infrastructure/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { ScrapingService } from '@/infrastructure/services/scraping.service';

@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @UseGuards(JwtAuthGuard)
  @Post('cnd')
  async getCnd(
    @CurrentUser() user: IUser, // Dados do usuário (incluindo a empresa) extraídos do JWT
    @Body('organ') organ: string, // Apenas o órgão é enviado no body
  ) {
    return await this.scrapingService.getCndByUser(user.id, organ);
  }
}
