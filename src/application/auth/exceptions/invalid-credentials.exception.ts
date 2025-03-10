// src/application/exceptions/auth/invalid-credentials.exception.ts
import { BaseException } from '@/application/shared/exceptions/base.exception';
import { HttpStatus } from '@nestjs/common';


export class InvalidCredentialsException extends BaseException {
  constructor(message = 'E-mail ou senha inválidos.') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}
