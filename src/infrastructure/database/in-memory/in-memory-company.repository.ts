import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { randomUUID } from 'node:crypto';

export class InMemoryCompanyRepository implements ICompanyRepository {
  private companies: Company[] = [];

  findAll(): Promise<Company[]> {
    return Promise.resolve(this.companies.filter((c) => !c.deletedAt));
  }

  create(data: CreateCompanyDTO): Promise<Company> {
    const id = randomUUID();

    const company = Company.create({
      id,
      name: data.name,
      fantasyName: data.fantasyName,
      cnpj: data.cnpj, // Corrigido de cpfCnpj para cnpj
      address: data.address,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });

    this.companies.push(company);
    return Promise.resolve(company);
  }

  findById(id: string): Promise<Company | null> {
    const company = this.companies.find((c) => c.id === id);
    return Promise.resolve(company || null);
  }

  findBySlug(slug: string): Promise<Company | null> {
    // Implementação do método ausente
    const company = this.companies.find(
      (c) => c.name.toLowerCase().replace(/\s+/g, '-') === slug,
    );
    return Promise.resolve(company || null);
  }

  update(companyId: string, data: UpdateCompanyDTO): Promise<Company> {
    const index = this.companies.findIndex((c) => c.id === companyId);
    if (index === -1) {
      throw new Error('Empresa não encontrada');
    }
    const company = this.companies[index];

    const updatedCompany = Company.create({
      id: company.id,
      name: data.name ?? company.name,
      fantasyName: data.fantasyName ?? company.fantasyName,
      cnpj: data.cnpj ?? company.cnpj,
      address: data.address ?? company.address,
      createdAt: company.createdAt,
      updatedAt: new Date(),
      deletedAt: company.deletedAt,
    });

    this.companies[index] = updatedCompany;
    return Promise.resolve(updatedCompany);
  }

  delete(companyId: string): Promise<Company> {
    const index = this.companies.findIndex((c) => c.id === companyId);
    if (index === -1) {
      throw new Error('Empresa não encontrada');
    }
    const company = this.companies[index];

    const deletedCompany = Company.create({
      id: company.id,
      name: company.name,
      fantasyName: company.fantasyName,
      cnpj: company.cnpj,
      address: company.address,
      createdAt: company.createdAt,
      updatedAt: new Date(),
      deletedAt: new Date(),
    });

    this.companies[index] = deletedCompany;
    return Promise.resolve(deletedCompany);
  }
}
