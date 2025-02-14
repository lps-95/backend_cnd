import { BaseError } from '@/use-cases/errors/base-error'

export class CompanyAlreadyExistsError extends BaseError {
  constructor() {
    super('Company already exists', 409) // 🔹 409 - Conflict
  }
}
