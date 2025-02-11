import { type Company, Prisma } from '@prisma/client'
import type { CompaniesRepository } from '../company/companies-repository'

export class InMemoryCompaniesRepository implements CompaniesRepository {
  public items: Company[] = []

  async findByCNPJ(cnpj: string) {
    return this.items.find((company) => company.cnpj === cnpj) || null
  }

  async create(data: Prisma.CompanyCreateInput) {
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
