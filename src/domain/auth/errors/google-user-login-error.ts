// src/use-cases/errors/google-user-login-error.ts

import { BaseError } from '@/use-cases/errors/base-error'

export class GoogleUserLoginError extends BaseError {
  constructor() {
    super('User registered via Google. Please use social login.', 403)
  }
}
