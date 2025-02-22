import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../base.exception';

export class EmailConflictException extends BaseException {
  constructor() {
    super('E-mail já está em uso.', HttpStatus.CONFLICT);
  }
}
