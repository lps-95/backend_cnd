// src/application/exceptions/cnd-consultation/cnd-consultation-not-found.exception.ts
import { NotFoundException } from '@nestjs/common';

export class CndConsultationNotFoundException extends NotFoundException {
  constructor() {
    super('Consulta de CND não encontrada.');
  }
}
