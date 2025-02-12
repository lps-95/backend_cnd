// src/use-cases/errors/session-expired-error.ts
import { BaseError } from './base-error'

export class SessionExpiredError extends BaseError {
  constructor() {
    super('Session expired. Please log in again.', 401)
  }
}
