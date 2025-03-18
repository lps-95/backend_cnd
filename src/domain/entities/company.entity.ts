import { CNPJ } from '../value-objects/cnpj.vo';

interface Address {
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export class Company {
  public readonly id: string;
  public readonly name: string;
  public readonly fantasyName: string;
  public readonly cnpj: CNPJ;
  public readonly address: Address;
  public readonly email?: string;
  public readonly phone?: string;
  public readonly celular?: string;
  public readonly website?: string;
  public readonly mainActivity?: string;
  public readonly foundedAt?: Date | null;
  public readonly representative?: string;
  public readonly status?: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly deletedAt?: Date | null;

  private constructor(props: {
    id: string;
    name: string;
    fantasyName: string;
    cnpj: CNPJ;
    address: Address;
    email?: string;
    phone?: string;
    celular?: string;
    website?: string;
    mainActivity?: string;
    foundedAt?: Date | null;
    representative?: string;
    status?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
  }) {
    this.id = props.id;
    this.name = props.name;
    this.fantasyName = props.fantasyName;
    this.cnpj = props.cnpj;
    this.address = props.address;
    this.email = props.email;
    this.phone = props.phone;
    this.celular = props.celular;
    this.website = props.website;
    this.mainActivity = props.mainActivity;
    this.foundedAt = props.foundedAt ?? null;
    this.representative = props.representative;
    this.status = props.status;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.deletedAt = props.deletedAt ?? null;
  }

  static create(data: {
    id: string;
    name: string;
    fantasyName: string;
    cnpj: CNPJ | string;
    address: Address;
    email?: string;
    phone?: string;
    celular?: string;
    website?: string;
    mainActivity?: string;
    foundedAt?: Date | null;
    representative?: string;
    status?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
  }): Company {
    return new Company({
      id: data.id,
      name: data.name,
      fantasyName: data.fantasyName,
      cnpj: typeof data.cnpj === 'string' ? CNPJ.create(data.cnpj) : data.cnpj,
      address: data.address,
      email: data.email,
      phone: data.phone,
      celular: data.celular,
      website: data.website,
      mainActivity: data.mainActivity,
      foundedAt: data.foundedAt ?? null,
      representative: data.representative,
      status: data.status,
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

  updateAddress(newAddress: Address): Company {
    return new Company({
      ...this,
      address: newAddress,
      updatedAt: new Date(),
    });
  }

  updateStatus(newStatus: string): Company {
    return new Company({
      ...this,
      status: newStatus,
      updatedAt: new Date(),
    });
  }

  // Método para retornar todos os dados da Company como um objeto plain
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      fantasyName: this.fantasyName,
      cnpj: this.cnpj.toString(),
      address: this.address,
      email: this.email,
      phone: this.phone,
      celular: this.celular,
      website: this.website,
      mainActivity: this.mainActivity,
      foundedAt: this.foundedAt,
      representative: this.representative,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      deletedAt: this.deletedAt,
    };
  }
}
