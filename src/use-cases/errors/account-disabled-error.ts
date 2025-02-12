// src/use-cases/errors/account-disabled-error.ts
import { BaseError } from './base-error'

export class AccountDisabledError extends BaseError {
  constructor() {
    super('Account not found or disabled.', 404)
  }
}
