import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../base.exception';

export class InvalidCredentialsException extends BaseException {
  constructor() {
    super('E-mail ou senha inválidos.', HttpStatus.UNAUTHORIZED);
  }
}
