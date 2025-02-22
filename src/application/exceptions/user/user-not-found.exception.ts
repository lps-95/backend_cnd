import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../base.exception';

export class UserNotFoundException extends BaseException {
  constructor() {
    super('Usuário não encontrado.', HttpStatus.NOT_FOUND);
  }
}
