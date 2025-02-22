import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../base.exception';

export class InvalidTokenException extends BaseException {
  constructor() {
    super('Token inválido ou revogado.', HttpStatus.UNAUTHORIZED);
  }
}
