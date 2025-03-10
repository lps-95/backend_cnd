// src/application/exceptions/company/company-not-found.exception.ts
import { NotFoundException } from '@nestjs/common';

export class CompanyNotFoundException extends NotFoundException {
  constructor() {
    super('Empresa não encontrada.');
  }
}
