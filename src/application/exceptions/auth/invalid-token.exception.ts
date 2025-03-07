// src/application/exceptions/auth/invalid-token.exception.ts
import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../base.exception';

export class InvalidTokenException extends BaseException {
  constructor(message = 'Token inválido ou revogado.') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}
