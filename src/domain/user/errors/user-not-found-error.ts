// src/use-cases/errors/user-not-found-error.ts

import { BaseError } from '@/use-cases/errors/base-error'

export class UserNotFoundError extends BaseError {
  constructor() {
    super('User not found.', 404) // 404 - Not Found
  }
}
