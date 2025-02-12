import { BaseError } from './base-error'

export class UserNotFoundError extends BaseError {
  constructor() {
    super('User not found', 404) // 🔹 404 - Not Found
  }
}
