export class UserAlreadyExistsException extends Error {
  constructor() {
    super('Usuário já cadastrado.');
    this.name = 'UserAlreadyExistsException';
  }
}
