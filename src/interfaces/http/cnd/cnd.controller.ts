import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import type { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('CND')
@Controller('cnd')
export class CndController {
  constructor(
    private readonly cndConsultationService: CndConsultationService,
  ) {}

  @Post('consult')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Inicia uma consulta de CND para uma empresa e órgão público',
  })
  @ApiResponse({
    status: 202,
    description:
      'Consulta iniciada com sucesso. Processamento assíncrono em andamento.',
  })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos.' })
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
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
  async consultCnd(@Body() body: { companyId: string; organId: string }) {
    await this.cndConsultationService.enqueueConsultation(
      body.companyId,
      body.organId,
    );
    return {
      message:
        'Consulta iniciada. Você receberá os resultados assim que processados.',
    };
  }

  @Get('history')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Consulta o histórico de CNDs' })
  @ApiResponse({ status: 200, description: 'Histórico retornado com sucesso.' })
  async getHistory(@Query('page') page: number) {
    return this.cndConsultationService.getConsultationHistory(page);
  }

  @Get('download')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Faz o download do PDF da CND' })
  @ApiResponse({ status: 200, description: 'PDF gerado com sucesso.' })
  @ApiResponse({
    status: 400,
    description: 'Consulta não encontrada ou PDF indisponível.',
  })
  async downloadPdf(@Query('consultationId') consultationId: string) {
    return this.cndConsultationService.generatePdf(consultationId);
  }
}
