// src/application/exceptions/user/email-conflict.exception.ts
import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../../shared/exceptions/base.exception';

/**
 * Exceção lançada quando o e-mail já está em uso.
 * Retorna um código de status HTTP 409 (CONFLICT).
 */
export class EmailConflictException extends BaseException {
  /**
   * Construtor da exceção.
   * A mensagem "E-mail já está em uso" é personalizada e o status é HTTP 409 (CONFLICT).
   */
  constructor() {
    super('E-mail já está em uso.', HttpStatus.CONFLICT);
  }
}
