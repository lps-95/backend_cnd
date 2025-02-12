// src/use-cases/errors/company-not-found-error.ts
import { BaseError } from './base-error'

export class CompanyNotFoundError extends BaseError {
  constructor() {
    super('Company not found.', 404)
  }
}
