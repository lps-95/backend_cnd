import {
  CndConsultationDownloadQueryDTO,
  CndConsultationHistoryQueryDTO,
  CndConsultationQueryDTO,
} from '@/application/cnd/dtos/cnd-consultation-query.dto';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('CND')
@ApiBearerAuth()
@Controller('cnd')
export class CndController {
  constructor(
    private readonly cndConsultationService: CndConsultationService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('consult')
  @ApiOperation({
    summary: 'Inicia uma consulta de CND',
    description:
      'Enfileira uma consulta para verificar a certidão negativa de débitos de uma empresa em um determinado órgão público.',
  })
  @ApiResponse({
    status: 202,
    description:
      'Consulta iniciada com sucesso. Processamento assíncrono em andamento.',
  })
  async consult(
    @Body(new ValidationPipe({ transform: true }))
    query: CndConsultationQueryDTO,
  ) {
    const { companyId, organId } = query;
    await this.cndConsultationService.enqueueConsultation(companyId, organId);
    return { message: 'Consulta iniciada. Aguarde os resultados.' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('history')
  @ApiOperation({
    summary: 'Consulta o histórico de consultas de CND',
    description: 'Retorna o histórico de consultas realizadas, paginado.',
  })
  @ApiResponse({
    status: 200,
    description: 'Histórico retornado com sucesso.',
  })
  async history(@Query() query: CndConsultationHistoryQueryDTO) {
    const page = query.page ?? 1;
    return this.cndConsultationService.getConsultationHistory(page);
  }

  @UseGuards(JwtAuthGuard)
  @Get('download')
  @ApiOperation({
    summary: 'Faz o download do PDF da CND',
    description:
      'Gera e retorna o PDF da consulta de CND, caso a consulta tenha sido completada com sucesso.',
  })
  @ApiResponse({
    status: 200,
    description: 'PDF gerado com sucesso.',
  })
  @ApiResponse({
    status: 400,
    description: 'Consulta não encontrada ou PDF indisponível.',
  })
  async download(@Query() query: CndConsultationDownloadQueryDTO) {
    return this.cndConsultationService.generatePdf(query.consultationId);
  }
}
