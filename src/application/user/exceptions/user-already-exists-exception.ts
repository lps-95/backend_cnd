// src/application/exceptions/user/user-already-exists-exception.ts
import { ConflictException } from '@nestjs/common';

/**
 * Exceção lançada quando o usuário já está cadastrado.
 * Retorna um código de status HTTP 409 (CONFLICT).
 */
export class UserAlreadyExistsException extends ConflictException {
  /**
   * Construtor da exceção.
   * A mensagem "Usuário já cadastrado" é personalizada e o status é HTTP 409 (CONFLICT).
   */
  constructor() {
    super('Usuário já cadastrado.');
  }
}
