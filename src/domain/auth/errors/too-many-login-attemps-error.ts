import { BaseError } from '@/use-cases/errors/base-error'

export class TooManyLoginAttemptsError extends BaseError {
  constructor() {
    super('Too many login attempts. Try again later.', 429)
  }
}
