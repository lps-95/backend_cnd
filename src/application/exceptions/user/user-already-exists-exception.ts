// src/domain/exceptions/user-already-exists.exception.ts
import { ConflictException } from '@nestjs/common';

export class UserAlreadyExistsException extends ConflictException {
  constructor() {
    super('Usuário já cadastrado.');
  }
}
