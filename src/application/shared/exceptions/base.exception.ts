// src/application/exceptions/base.exception.ts
import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Exceção base para personalizar erros HTTP.
 *
 * Essa classe serve como base para criar exceções personalizadas,
 * permitindo que o usuário defina a mensagem de erro e o código de status HTTP.
 */
export class BaseException extends HttpException {
  /**
   * Construtor da exceção base.
   * @param message Mensagem de erro que será retornada na resposta.
   * @param statusCode Código de status HTTP a ser retornado.
   */
  constructor(message: string, statusCode: HttpStatus) {
    // Passa os dados para o HttpException: o primeiro parâmetro é o objeto de resposta e o segundo é o código de status
    super({ message, statusCode }, statusCode);
  }
}
