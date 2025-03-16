import { IUser } from '@/domain/interfaces/user.interface';
import { CurrentUser } from '@/infrastructure/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { SCRAPER_CONFIGS } from '@/infrastructure/scraping/configs/orgaos.config';
import { ScrapingService } from '@/infrastructure/services/scraping.service';
import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';

@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  /**
   * Solicita a Certidão Negativa de Débitos (CND)
   */
  @UseGuards(JwtAuthGuard)
  @Post('cnd')
  async getCnd(
    @CurrentUser() user: IUser, // Usuário autenticado já contém o CNPJ
    @Body('organ') organ: string,
    @Body('certificate') certificate: string,
  ) {
    // Obtendo o CNPJ diretamente do usuário autenticado
    const cnpj = user.employees[0]?.company?.cnpj;

    if (!cnpj) {
      throw new UnauthorizedException('CNPJ não encontrado para o usuário.');
    }

    console.log('📩 Enviando CNPJ para ScrapingService:', cnpj);

    try {
      const { certificateUrl } = await this.scrapingService.getCndByUser(
        user.id,
        organ,
        certificate,
        cnpj, // Enviando apenas o CNPJ
      );

      return {
        status: 'success',
        message: 'Certidão gerada com sucesso!',
        certificateUrl,
      };
    } catch (error) {
      console.error(`❌ [Erro no Scraping]`, error);

      throw new HttpException(
        error instanceof Error ? error.message : 'Erro desconhecido',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Retorna a lista de scrapers disponíveis
   */
  @Get('available')
  getAvailableScrapers() {
    return {
      message: 'List of available scrapers',
      total: SCRAPER_CONFIGS.length,
      scrapers: SCRAPER_CONFIGS,
    };
  }

  /**
   * Obtém o histórico de consultas do usuário
   */
  @UseGuards(JwtAuthGuard)
  @Get('consultations')
  async getUserConsultations(@CurrentUser() user: IUser) {
    return await this.scrapingService.getConsultationHistory(user.id);
  }

  /**
   * Retorna a screenshot de uma consulta específica
   */
  @UseGuards(JwtAuthGuard)
  @Get('screenshot/:id')
  async getScreenshot(@Param('id') id: string, @Res() res: Response) {
    try {
      const screenshotBuffer =
        await this.scrapingService.getScreenshotByConsultationId(id);
      res.setHeader('Content-Type', 'image/png');
      res.send(screenshotBuffer);
    } catch (error) {
      console.error(
        `❌ [Erro ao buscar screenshot] ${
          error instanceof Error ? error.message : JSON.stringify(error)
        }`,
      );

      throw new HttpException(
        'Screenshot não encontrada.',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
