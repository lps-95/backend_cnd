export class CndConsultationEntity {
  // Propriedades privadas podem ser declaradas com "readonly" se não forem alteradas após a criação
  public readonly id: string;
  public companyId: string;
  public organId: string;
  public status: string;
  public requestedAt: Date;
  public resultUrl?: string;
  public completedAt?: Date;

  private constructor(
    id: string,
    companyId: string,
    organId: string,
    status: string,
    requestedAt: Date,
    resultUrl?: string,
    completedAt?: Date,
  ) {
    this.id = id;
    this.companyId = companyId;
    this.organId = organId;
    this.status = status;
    this.requestedAt = requestedAt;
    this.resultUrl = resultUrl;
    this.completedAt = completedAt;
  }

  // Método de fábrica para criar uma nova entidade
  static create(props: {
    id?: string;
    companyId: string;
    organId: string;
    status: string;
    requestedAt?: Date;
    resultUrl?: string;
    completedAt?: Date;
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

  // Exemplo de gerador de ID (pode usar UUID ou outro método)
  private static generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
