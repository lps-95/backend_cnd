// src/domain/entities/cnd-consultation.entity.ts
import { randomUUID } from 'node:crypto';

export class CndConsultation {
  public readonly id: string;
  public readonly companyId: string;
  public readonly organId: string | null;
  public readonly status: 'PENDING' | 'COMPLETED' | 'FAILED';
  public readonly resultUrl: string | null;
  public readonly requestedAt: Date;
  public readonly completedAt: Date | null;

  constructor(
    id: string,
    companyId: string,
    organId: string | null,
    status: 'PENDING' | 'COMPLETED' | 'FAILED',
    resultUrl: string | null,
    requestedAt: Date,
    completedAt: Date | null,
  ) {
    this.id = id || randomUUID();
    this.companyId = companyId;
    this.organId = organId;
    this.status = status;
    this.resultUrl = resultUrl;
    this.requestedAt = requestedAt;
    this.completedAt = completedAt;
  }

  static create(
    companyId: string,
    organId: string | null,
    status: 'PENDING' | 'COMPLETED' | 'FAILED',
    resultUrl: string | null,
    requestedAt: Date,
    completedAt: Date | null,
  ): CndConsultation {
    return new CndConsultation(
      randomUUID(),
      companyId,
      organId,
      status,
      resultUrl,
      requestedAt,
      completedAt,
    );
  }
}
