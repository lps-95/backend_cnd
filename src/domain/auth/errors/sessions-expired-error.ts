import { BaseError } from '@/use-cases/errors/base-error'

export class SessionExpiredError extends BaseError {
  constructor() {
    super('Session expired. Please log in again.', 401)
  }
}
