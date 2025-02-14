import { BaseError } from '@/use-cases/errors/base-error'

export class ResourceNotFoundError extends BaseError {
  constructor() {
    super('Resource not found.', 400)
  }
}
