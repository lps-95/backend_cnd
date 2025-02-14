import { Company, Prisma } from '@prisma/client'

export interface CompaniesRepository {
  findById(id: string): Promise<Company | null>
  update(id: string, data: Prisma.CompanyUpdateInput): Promise<Company>
  findByCNPJ(cnpj: string): Promise<Company | null>
  create(data: Prisma.CompanyCreateInput): Promise<Company>
  delete(id: string): Promise<void>
}
