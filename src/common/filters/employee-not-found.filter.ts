// src/application/exceptions/filter/employee-not-found.filter.ts
import { EmployeeNotFoundException } from '@/application/employee/exceptions/employee-not-found.exception';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(EmployeeNotFoundException)
export class EmployeeNotFoundFilter implements ExceptionFilter {
  catch(exception: EmployeeNotFoundException, host: ArgumentsHost) {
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
