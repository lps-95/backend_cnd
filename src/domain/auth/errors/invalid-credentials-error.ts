import { BaseError } from '../../../use-cases/errors/base-error'

export class InvalidCredentialsError extends BaseError {
  constructor() {
    super('Invalid credentials', 401) // 🔹 401 - Unauthorized
  }
}
