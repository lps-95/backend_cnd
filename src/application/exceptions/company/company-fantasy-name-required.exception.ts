import { BadRequestException } from '@nestjs/common';

export class CompanyFantasyNameRequiredException extends BadRequestException {
  constructor() {
    super('Nome fantasia é obrigatório.');
  }
}
