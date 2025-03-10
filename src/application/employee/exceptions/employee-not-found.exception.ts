// src/application/exceptions/employee/employee-not-found.exception.ts
import { NotFoundException } from '@nestjs/common';

export class EmployeeNotFoundException extends NotFoundException {
  constructor() {
    super('Funcionário não encontrado.');
  }
}
