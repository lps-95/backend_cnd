// src/use-cases/errors/company-not-found-error.ts

import { BaseError } from '@/use-cases/errors/base-error'

export class CompanyDeleteError extends BaseError {
  constructor() {
    super('Error in delete company', 404)
  }
}
