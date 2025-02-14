// src/domain/company/repositories/in-memory/in-memory-company-repository.ts
import { CompaniesRepository } from '@/domain/company/repositories/companies-repository'
import { Company, Prisma } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

export class InMemoryCompaniesRepository implements CompaniesRepository {
  public items: Company[] = []

  async findById(id: string): Promise<Company | null> {
    return this.items.find((company) => company.id === id) || null
  }

  async findByCNPJ(cnpj: string): Promise<Company | null> {
    return this.items.find((company) => company.cnpj === cnpj) || null
  }

  async create(data: Prisma.CompanyCreateInput): Promise<Company> {
    const company: Company = {
      id: uuidv4(),
      name: data.name,
      cnpj: data.cnpj,
      logo_url: data.logo_url ?? null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      owner_id: data.owner.connect!.id!,
      phone: data.phone ?? null,
      cep: data.cep ?? null,
      address: data.address ?? null,
      address_number: data.address_number ?? null,
      complement: data.complement ?? null,
      district: data.district ?? null,
      city: data.city ?? null,
      state: data.state ?? null,
      country: data.country ?? null,
    }

    this.items.push(company)
    return company
  }

  async update(id: string, data: Prisma.CompanyUpdateInput): Promise<Company> {
    const company = this.items.find((company) => company.id === id)
    if (!company) {
      throw new Error('Company not found')
    }
    Object.assign(company, { ...data, updated_at: new Date() })
    return company
  }

  async delete(id: string): Promise<void> {
    const index = this.items.findIndex((company) => company.id === id)
    if (index !== -1) {
      this.items.splice(index, 1)
    }
  }
}
