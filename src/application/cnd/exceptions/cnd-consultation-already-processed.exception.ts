// src/application/exceptions/cnd-consultation/cnd-consultation-already-processed.exception.ts
import { ConflictException } from '@nestjs/common';

export class CndConsultationAlreadyProcessedException extends ConflictException {
  constructor() {
    super('Consulta de CND já foi processada.');
  }
}
