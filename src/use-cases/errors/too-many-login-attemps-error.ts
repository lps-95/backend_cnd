// src/use-cases/errors/too-many-login-attempts-error.ts
import { BaseError } from './base-error'

export class TooManyLoginAttemptsError extends BaseError {
  constructor() {
    super('Too many login attempts. Try again later.', 429)
  }
}
