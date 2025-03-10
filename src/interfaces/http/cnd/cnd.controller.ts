import {
  type CndConsultationDownloadQueryDTO,
  type CndConsultationHistoryQueryDTO,
  CndConsultationQueryDTO,
} from '@/application/cnd/dtos/cnd-consultation-query.dto';
import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('CND')
@Controller('cnd')
@UseGuards(AuthGuard)
@UsePipes(new ValidationPipe({ transform: true }))
export class CndController {
  constructor(
    private readonly cndConsultationService: CndConsultationService,
  ) {}

  @Post('consult')
  @ApiOperation({
    summary: 'Inicia uma consulta de CND',
    description:
      'Enfileira uma consulta para verificar a certidão negativa de débitos de uma empresa em um determinado órgão público.',
  })
  @ApiBody({ type: CndConsultationQueryDTO })
  @ApiResponse({
    status: 202,
    description:
      'Consulta iniciada com sucesso. Processamento assíncrono em andamento.',
  })
  async consult(@Query() query: CndConsultationQueryDTO) {
    const { companyId, organId } = query;
    await this.cndConsultationService.enqueueConsultation(companyId, organId);
    return { message: 'Consulta iniciada. Aguarde os resultados.' };
  }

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
