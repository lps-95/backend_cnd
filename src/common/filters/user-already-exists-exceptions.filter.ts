// src/application/exceptions/filter/user-already-exists-exceptions.filter.ts
import { UserAlreadyExistsException } from '@/application/user/exceptions/user-already-exists-exception';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Filtro para capturar exceções do tipo UserAlreadyExistsException.
 * Quando essa exceção é lançada, retorna um erro HTTP 409 (CONFLICT).
 */
@Catch(UserAlreadyExistsException)
export class UserAlreadyExistsFilter implements ExceptionFilter {
  /**
   * Método que captura a exceção UserAlreadyExistsException e envia uma resposta customizada.
   * @param exception Exceção capturada
   * @param host Contexto do request e response
   */
  catch(exception: UserAlreadyExistsException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Cria a resposta com status HTTP 409 (CONFLICT)
    response.status(HttpStatus.CONFLICT).json({
      statusCode: HttpStatus.CONFLICT,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message, // A mensagem personalizada da exceção
    });
  }
}
