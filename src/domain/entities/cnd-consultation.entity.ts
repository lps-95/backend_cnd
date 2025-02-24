// src/domain/entities/cnd-consultation.entity.ts

export class CndConsultationEntity {
  public readonly id: string;
  public readonly companyId: string;
  public readonly organId: string | null;
  public readonly status: string;
  public readonly resultUrl: string | null;
  public readonly requestedAt: Date;
  public readonly completedAt: Date | null;

  private constructor(
    id: string,
    companyId: string,
    organId: string | null,
    status: string,
    requestedAt: Date,
    resultUrl?: string | null,
    completedAt?: Date | null,
  ) {
    this.id = id;
    this.companyId = companyId;
    this.organId = organId;
    this.status = status;
    this.requestedAt = requestedAt;
    this.resultUrl = resultUrl ?? null;
    this.completedAt = completedAt ?? null;
  }

  static create(props: {
    id?: string;
    companyId: string;
    organId: string | null;
    status: string;
    requestedAt?: Date;
    resultUrl?: string | null;
    completedAt?: Date | null;
  }): CndConsultationEntity {
    return new CndConsultationEntity(
      props.id ?? this.generateId(),
      props.companyId,
      props.organId,
      props.status,
      props.requestedAt ?? new Date(),
      props.resultUrl,
      props.completedAt,
    );
  }

  private static generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
