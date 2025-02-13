import { BaseError } from '@/use-cases/errors/base-error';


export class UserAlreadyExistsError extends BaseError {
  constructor() {
    super('User already exists', 409)
  }
}
