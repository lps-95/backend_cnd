import { prisma } from '@/infrastructure/lib/prisma'
import type { Prisma } from '@prisma/client'
import type { CompaniesRepository } from '../company/companies-repository'

export class PrismaCompaniesRepository implements CompaniesRepository {
  async findById(id: string) {
    return prisma.company.findUnique({ where: { id } })
  }

  async findByCNPJ(cnpj: string) {
    return prisma.company.findUnique({ where: { cnpj } })
  }

  async create(data: Prisma.CompanyCreateInput) {
    return prisma.company.create({ data })
  }

  async delete(id: string) {
    await prisma.company.delete({ where: { id } })
  }
}
