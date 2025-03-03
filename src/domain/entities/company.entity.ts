import { CNPJ } from '../value-objects/cnpj.vo';

export class Company {
  public readonly id: string;
  public readonly name: string;
  public readonly fantasyName: string;
  public readonly cnpj: CNPJ;
  public readonly address: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly deletedAt?: Date | null;

  private constructor(props: {
    id: string;
    name: string;
    fantasyName: string;
    cnpj: CNPJ;
    address: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
  }) {
    this.id = props.id;
    this.name = props.name;
    this.fantasyName = props.fantasyName;
    this.cnpj = props.cnpj;
    this.address = props.address;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.deletedAt = props.deletedAt ?? null;
  }

  static create(data: {
    id: string;
    name: string;
    fantasyName: string;
    cnpj: CNPJ | string; // Aceitar tanto um objeto CNPJ quanto uma string
    address: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
  }): Company {
    return new Company({
      id: data.id,
      name: data.name,
      fantasyName: data.fantasyName,
      cnpj: typeof data.cnpj === 'string' ? CNPJ.create(data.cnpj) : data.cnpj, // Corrigido
      address: data.address,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      deletedAt: data.deletedAt ?? null,
    });
  }

  updateName(newName: string): Company {
    return new Company({
      ...this,
      name: newName,
      updatedAt: new Date(),
    });
  }

  updateFantasyName(newFantasyName: string): Company {
    return new Company({
      ...this,
      fantasyName: newFantasyName,
      updatedAt: new Date(),
    });
  }
}
