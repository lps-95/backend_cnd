// src/application/exceptions/filter/all-exceptions.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { logger } from '@/common/logger';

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

    // Se a exceção for um objeto de erro, pega o stack
    const stack = exception instanceof Error ? exception.stack : null;

    // Loga o erro de forma detalhada
    logger.error('Erro capturado pelo AllExceptionsFilter', {
      exception, // Exceção completa
      path: request.url, // URL que causou o erro
      timestamp: new Date().toISOString(), // Timestamp do erro
      status, // Status HTTP do erro
      error: errorMessage, // Mensagem de erro
      stack, // Stack trace, se disponível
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
