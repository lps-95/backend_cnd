import { BadRequestException } from '@nestjs/common';

export class InvalidCNPJException extends BadRequestException {
  constructor() {
    super('CNPJ inválido.');
  }
}
