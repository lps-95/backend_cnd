// src/application/exceptions/employee/employee-already-exists.exception.ts
import { ConflictException } from '@nestjs/common';

export class EmployeeAlreadyExistsException extends ConflictException {
  constructor() {
    super('Funcionário já cadastrado.');
  }
}
