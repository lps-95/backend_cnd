// src/application/exceptions/filter/company-not-found.filter.ts
import { CompanyNotFoundException } from '@/application/exceptions/company/company-not-found.exception';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(CompanyNotFoundException)
export class CompanyNotFoundFilter implements ExceptionFilter {
  catch(exception: CompanyNotFoundException, host: ArgumentsHost) {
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
