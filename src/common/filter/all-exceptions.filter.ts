// src/common/filter/all-exceptions.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Logger } from 'winston';
import { logger } from '../logger';

const typedLogger = logger as Logger;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Define o status: se for uma HttpException, usa seu status; caso contrário, 500
    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    // Garante que acessamos de forma segura as informações do erro
    const errorMessage =
      exception instanceof HttpException
        ? exception.message
        : 'Internal server error';

    // Loga o erro usando o Winston (ou outro logger)
    typedLogger.error('Erro capturado pelo AllExceptionsFilter', {
      timestamp: new Date().toISOString(),
      path: request.url,
      status,
      error: errorMessage,
    });

    // Retorna a resposta para o cliente
    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: errorMessage,
    });
  }
}
