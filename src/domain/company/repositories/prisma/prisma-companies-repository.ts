import type { CompaniesRepository } from '@/domain/company/repositories/companies-repository'
import { Ability } from '@casl/ability'
import { Company, Prisma, PrismaClient } from '@prisma/client'

export class PrismaCompaniesRepository implements CompaniesRepository {
  constructor(
    private prisma: PrismaClient,
    private ability: Ability
  ) {}

  async findById(id: string): Promise<Company | null> {
    return this.prisma.company.findUnique({ where: { id } })
  }

  async findByCNPJ(cnpj: string): Promise<Company | null> {
    return this.prisma.company.findUnique({ where: { cnpj } })
  }

  async create(data: Prisma.CompanyCreateInput): Promise<Company> {
    return this.prisma.company.create({ data })
  }

  async update(id: string, data: Prisma.CompanyUpdateInput): Promise<Company> {
    const company = await this.prisma.company.findUnique({ where: { id } })
    if (!company) {
      throw new Error('Company not found')
    }

    // Verificar permissão com CASL antes de fazer a atualização
    if (!this.ability.can('update', company)) {
      throw new Error('You do not have permission to update this company')
    }

    return this.prisma.company.update({ where: { id }, data })
  }

  async delete(id: string): Promise<void> {
    await this.prisma.company.delete({ where: { id } })
  }
}
