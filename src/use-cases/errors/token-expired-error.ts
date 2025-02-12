import { BaseError } from './base-error'

export class TokenExpiredError extends BaseError {
  constructor() {
    super('Token inválido ou expirado.', 401)
  }
}
