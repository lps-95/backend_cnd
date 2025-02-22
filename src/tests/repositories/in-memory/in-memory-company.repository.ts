// src/tests/repositories/in-memory/in-memory-company.repository.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';

export class InMemoryCompanyRepository implements ICompanyRepository {
  private companies: Company[] = [];

  findAll(): Promise<Company[]> {
    // Filtra empresas não deletadas (soft delete)
    return Promise.resolve(this.companies.filter((c) => !c.deletedAt));
  }

  create(data: CreateCompanyDTO): Promise<Company> {
    // Gere o slug a partir do nome
    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    const company = Company.create(data.name, data.address, slug);
    this.companies.push(company);
    return Promise.resolve(company);
  }

  findById(id: string): Promise<Company | null> {
    const company = this.companies.find((c) => c.id === id);
    return Promise.resolve(company || null);
  }

  findBySlug(slug: string): Promise<Company | null> {
    const company = this.companies.find((c) => c.slug === slug);
    return Promise.resolve(company || null);
  }

  update(companyId: string, data: UpdateCompanyDTO): Promise<Company> {
    const index = this.companies.findIndex((c) => c.id === companyId);
    if (index === -1) {
      throw new Error('Empresa não encontrada');
    }
    const company = this.companies[index];
    // Atualiza os campos permitidos e mantém os demais
    const updatedCompany = Company.create(
      data.name ?? company.name,
      data.address ?? company.address,
      company.slug, // mantém o slug original
      company.id,
      company.createdAt,
      new Date(), // atualiza updatedAt
      company.deletedAt,
    );
    this.companies[index] = updatedCompany;
    return Promise.resolve(updatedCompany);
  }

  delete(companyId: string): Promise<Company> {
    const index = this.companies.findIndex((c) => c.id === companyId);
    if (index === -1) {
      throw new Error('Empresa não encontrada');
    }
    const company = this.companies[index];
    // Soft delete: atualiza o campo deletedAt para a data atual
    const deletedCompany = Company.create(
      company.name,
      company.address,
      company.slug,
      company.id,
      company.createdAt,
      new Date(), // updatedAt
      new Date(), // deletedAt
    );
    this.companies[index] = deletedCompany;
    return Promise.resolve(deletedCompany);
  }
}
