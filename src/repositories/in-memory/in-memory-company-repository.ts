import { type Company, Prisma } from '@prisma/client'
import { CompaniesRepository } from '../company/companies-repository'

export class InMemoryCompaniesRepository implements CompaniesRepository {
  public items: Company[] = []

  async findById(id: string): Promise<Company | null> {
    return this.items.find((company) => company.id === id) || null
  }

  async delete(id: string): Promise<void> {
    const index = this.items.findIndex((company) => company.id === id)
    if (index === -1) {
      throw new Error('Empresa não encontrada.')
    }
    this.items.splice(index, 1)
  }

  async findByCNPJ(cnpj: string): Promise<Company | null> {
    return this.items.find((company) => company.cnpj === cnpj) || null
  }

  async create(data: Prisma.CompanyCreateInput): Promise<Company> {
    const company: Company = {
      id: `company-${this.items.length + 1}`,
      name: data.name,
      cnpj: data.cnpj,
      avatar_url: data.avatar_url || null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ownerId: data.owner.connect?.id!,
    }

    this.items.push(company)
    return company
  }
}
