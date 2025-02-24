// src/interfaces/http/cnd/cnd.controller.ts
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('CND')
@Controller('cnd')
@UseGuards(AuthGuard)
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
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        companyId: { type: 'string', example: 'company-uuid' },
        organId: { type: 'string', example: 'organ-uuid' },
      },
      required: ['companyId', 'organId'],
    },
  })
  @ApiResponse({
    status: 202,
    description:
      'Consulta iniciada com sucesso. Processamento assíncrono em andamento.',
  })
  async consult(@Query() query: { companyId: string; organId: string }) {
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
  async history(@Query('page') page: number) {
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
  async download(@Query('consultationId') consultationId: string) {
    return this.cndConsultationService.generatePdf(consultationId);
  }
}
