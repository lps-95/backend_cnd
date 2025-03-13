// src/application/exceptions/auth/authentication-failed.exception.ts
import { UnauthorizedException } from '@nestjs/common';

export class AuthenticationFailedException extends UnauthorizedException {
  constructor(message = 'Falha na autenticação. Tente novamente.') {
    super({
      statusCode: 401,
      message,
      error: 'AuthenticationFailed',
    });
  }
}
