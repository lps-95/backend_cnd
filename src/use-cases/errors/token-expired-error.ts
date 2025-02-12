import { BaseError } from './base-error'

export class InvalidOrExpiredTokenError extends BaseError {
  constructor() {
    super('Invalid or expired token.', 401)
  }
}
