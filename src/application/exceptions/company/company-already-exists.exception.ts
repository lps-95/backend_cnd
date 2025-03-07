// src/application/exceptions/company/company-already-exists.exception.ts
import { ConflictException } from '@nestjs/common';

export class CompanyAlreadyExistsException extends ConflictException {
  constructor() {
    super('Empresa já cadastrada.');
  }
}
