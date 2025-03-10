// src/application/exceptions/auth/invalid-token.exception.ts
import { BaseException } from '@/application/shared/exceptions/base.exception';
import { HttpStatus } from '@nestjs/common';

export class InvalidTokenException extends BaseException {
  constructor(message = 'Token inválido ou revogado.') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}
