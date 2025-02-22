import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Exceção base para personalizar erros HTTP
 */
export class BaseException extends HttpException {
  constructor(message: string, statusCode: HttpStatus) {
    super({ message, statusCode }, statusCode);
  }
}
