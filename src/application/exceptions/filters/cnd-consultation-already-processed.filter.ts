// src/application/exceptions/filter/cnd-consultation-already-processed.filter.ts
import { CndConsultationAlreadyProcessedException } from '@/application/exceptions/cnd-consultation/cnd-consultation-already-processed.exception';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(CndConsultationAlreadyProcessedException)
export class CndConsultationAlreadyProcessedFilter implements ExceptionFilter {
  catch(
    exception: CndConsultationAlreadyProcessedException,
    host: ArgumentsHost,
  ) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    response.status(HttpStatus.CONFLICT).json({
      statusCode: HttpStatus.CONFLICT,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}
