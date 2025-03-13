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
    @CurrentUser() user: IUser, // Dados do usuário extraídos do JWT
    @Body('organ') organ: string, // Apenas o órgão é enviado no body
    @Body('certificate') certificate: string,
  ) {
    console.log(
      `📌 Recebida solicitação de scraping para usuário ${user.id} no órgão ${organ}`,
    );

    if (!organ || typeof organ !== 'string') {
      console.error('❌ Órgão inválido ou não informado.');
      throw new HttpException(
        'Órgão inválido ou não informado.',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const certificatePath = await this.scrapingService.getCndByUser(
        user.id,
        organ,
        certificate,
      );

      console.log(`✅ Scraping finalizado com sucesso para o órgão ${organ}.`);

      return {
        status: 'success',
        message: 'Certidão gerada com sucesso!',
        certificatePath,
      };
    } catch (error) {
      console.error(
        `❌ Erro no scraping: ${error instanceof Error ? error.message : error}`,
      );

      throw new HttpException(
        'Erro ao processar a consulta da CND.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
