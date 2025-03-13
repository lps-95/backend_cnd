import { randomUUID } from 'node:crypto';

export enum ConsultationStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  IN_PROGRESS = 'IN_PROGRESS',
  CANCELLED = 'CANCELLED',
}

export class CndConsultation {
  public readonly id: string;
  public readonly companyId: string;
  public readonly organId: string | null;
  public readonly status:
    | 'PENDING'
    | 'COMPLETED'
    | 'FAILED'
    | 'IN_PROGRESS'
    | 'CANCELLED';
  public readonly resultUrl: string | null;
  public readonly requestedAt: Date;
  public readonly completedAt: Date | null;
  public readonly pdf: Buffer | null; // ✅ Nova propriedade adicionada

  constructor(
    id: string,
    companyId: string,
    organId: string | null,
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'IN_PROGRESS' | 'CANCELLED',
    resultUrl: string | null,
    requestedAt: Date,
    completedAt: Date | null,
    pdf: Buffer | null, // ✅ Nova propriedade adicionada ao construtor
  ) {
    this.id = id || randomUUID();
    this.companyId = companyId;
    this.organId = organId;
    this.status = status;
    this.resultUrl = resultUrl;
    this.requestedAt = requestedAt;
    this.completedAt = completedAt;
    this.pdf = pdf; // ✅ Inicializando a propriedade
  }

  static create(
    companyId: string,
    organId: string | null,
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'IN_PROGRESS' | 'CANCELLED',
    resultUrl: string | null,
    requestedAt: Date,
    completedAt: Date | null,
    pdf: Buffer | null, // ✅ Nova propriedade adicionada ao factory
  ): CndConsultation {
    return new CndConsultation(
      randomUUID(),
      companyId,
      organId,
      status,
      resultUrl,
      requestedAt,
      completedAt,
      pdf, // ✅ Nova propriedade passada na instância
    );
  }
}
