// src/use-cases/errors/user-not-found-error.ts
export class UserNotFoundError extends Error {
  constructor() {
    super('User not found.')
    this.name = 'UserNotFoundError'
  }
}
