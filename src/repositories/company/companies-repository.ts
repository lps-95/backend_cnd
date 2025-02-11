import type { Company, Prisma } from '@prisma/client'

export interface CompaniesRepository {
  findByCNPJ(cnpj: string): Promise<Company | null>
  create(data: Prisma.CompanyCreateInput): Promise<Company>
}
