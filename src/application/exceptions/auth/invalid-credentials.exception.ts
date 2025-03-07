// src/application/exceptions/auth/invalid-credentials.exception.ts
import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../base.exception';

export class InvalidCredentialsException extends BaseException {
  constructor(message = 'E-mail ou senha inválidos.') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}
