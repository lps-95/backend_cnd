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
    // 🔹 Ajuste de campos obrigatórios e opcionais:
    //    Se phone, cep, etc. estiverem marcados como opcionais/nullable no Prisma, você pode usar ?? null
    //    Caso sejam obrigatórios, você precisa garantir que `data` contenha esses valores.

    const company: Company = {
      id: `company-${this.items.length + 1}`,
      name: data.name,
      cnpj: data.cnpj,
      avatar_url: data.avatar_url ?? null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ownerId: data.owner.connect?.id!,

      // Se no Prisma for "String?" (opcional), podemos colocar:
      phone: data.phone ?? null,
      cep: data.cep ?? null,
      address: data.address ?? null,
      address_number: data.address_number ?? null,
      city: data.city ?? null,
      state: data.state ?? null,
      country: data.country ?? null,
      complement: null,
      district: null,
    }

    this.items.push(company)
    return company
  }
}
