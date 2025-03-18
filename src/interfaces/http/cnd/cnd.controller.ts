import { CndConsultationDownloadQueryDTO } from '@/application/cnd/dtos/cnd-consultation-query.dto';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import {
  Controller,
  Get,
  NotFoundException,
  Query,
  Res,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

@ApiTags('CND')
@ApiBearerAuth()
@Controller('cnd')
export class CndController {
  constructor(
    private readonly cndConsultationService: CndConsultationService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('download')
  @ApiOperation({
    summary: 'Faz o download do PDF da CND',
    description:
      'Retorna o PDF da consulta de CND, caso tenha sido completada com sucesso.',
  })
  @ApiResponse({
    status: 200,
    description: 'PDF gerado com sucesso.',
  })
  @ApiResponse({
    status: 404,
    description: 'Consulta não encontrada ou PDF indisponível.',
  })
  async download(
    @Query(new ValidationPipe({ transform: true }))
    query: CndConsultationDownloadQueryDTO,
    @Res() res: Response,
  ) {
    try {
      const pdfBuffer = await this.cndConsultationService.getPdfFromDatabase(
        query.consultationId,
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="certidao_${query.consultationId}.pdf"`,
      );

      return res.send(pdfBuffer);
    } catch (error) {
      throw new NotFoundException('PDF não encontrado para esta consulta.');
    }
  }
}
