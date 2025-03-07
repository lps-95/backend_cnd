// src/application/exceptions/filter/cnd-consultation-not-found.filter.ts
import { CndConsultationNotFoundException } from '@/application/exceptions/cnd-consultation/cnd-consultation-not-found.exception';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(CndConsultationNotFoundException)
export class CndConsultationNotFoundFilter implements ExceptionFilter {
  catch(exception: CndConsultationNotFoundException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    response.status(HttpStatus.NOT_FOUND).json({
      statusCode: HttpStatus.NOT_FOUND,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}
