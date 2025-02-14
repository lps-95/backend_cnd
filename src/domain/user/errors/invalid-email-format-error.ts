// src/use-cases/errors/invalid-email-format-error.ts

import { BaseError } from '@/use-cases/errors/base-error';


export class InvalidEmailFormatError extends BaseError {
  constructor() {
    super('Invalid email format.', 400)
  }
}
