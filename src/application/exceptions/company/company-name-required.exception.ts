import { BadRequestException } from '@nestjs/common';

export class CompanyNameRequiredException extends BadRequestException {
  constructor() {
    super('Nome da empresa é obrigatório.');
  }
}
