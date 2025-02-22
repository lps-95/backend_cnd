import { UnauthorizedException } from '@nestjs/common';

export class AuthenticationFailedException extends UnauthorizedException {
  constructor() {
    super('Falha na autenticação. Tente novamente.');
  }
}
