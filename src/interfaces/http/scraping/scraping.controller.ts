import { IUser } from '@/domain/interfaces/user.interface';
import { CurrentUser } from '@/infrastructure/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { ScrapingService } from '@/infrastructure/services/scraping.service';
import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @UseGuards(JwtAuthGuard)
  @Post('cnd')
  async getCnd(
    @CurrentUser() user: IUser,
    @Body('organ') organ: string,
    @Body('certificate') certificate: string,
  ) {
    console.log(
      `📌 [Scraping] Solicitação de CND - Usuário: ${user.id}, Órgão: ${organ}`,
    );

    if (!organ || typeof organ !== 'string') {
      console.error('❌ Órgão inválido ou não informado.');
      throw new HttpException(
        'Órgão inválido ou não informado.',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!certificate || typeof certificate !== 'string') {
      console.error('❌ Certificado inválido ou não informado.');
      throw new HttpException(
        'Certificado inválido ou não informado.',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const certificatePath = await this.scrapingService.getCndByUser(
        user.id,
        organ,
        certificate,
      );

      console.log(
        `✅ [Scraping] CND gerada com sucesso para o órgão ${organ}.`,
      );

      return {
        status: 'success',
        message: 'Certidão gerada com sucesso!',
        certificatePath,
      };
    } catch (error) {
      console.error(
        `❌ [Erro no Scraping] ${error instanceof Error ? error.message : error}`,
      );

      throw new HttpException(
        error instanceof Error
          ? error.message
          : 'Erro ao processar a consulta da CND.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
