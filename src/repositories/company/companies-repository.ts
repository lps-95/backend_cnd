import type { Company, Prisma } from '@prisma/client'

export interface CompaniesRepository {
  findById(id: string): Promise<Company | null>
  findByCNPJ(cnpj: string): Promise<Company | null>
  create(data: Prisma.CompanyCreateInput): Promise<Company>
  delete(id: string): Promise<void> // 🔹 Método para excluir uma empresa
}
