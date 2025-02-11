import { prisma } from '@/lib/prisma'
import type { Company, Prisma } from '@prisma/client'
import type { CompaniesRepository } from '../company/companies-repository'

export class PrismaCompaniesRepository implements CompaniesRepository {
  async findByCNPJ(cnpj: string): Promise<Company | null> {
    const company = await prisma.company.findUnique({
      where: {
        cnpj,
      },
    })
    return company
  }
  async create(data: Prisma.CompanyCreateInput): Promise<Company> {
    const company = await prisma.company.create({
      data,
    })
    return company
  }
}
