import { PrismaCompaniesRepository } from '@/domain/company/repositories/prisma/prisma-companies-repository'
import { DeleteCompanyUseCase } from '@/domain/company/use-case/delete-company/delete-company-use-case'

export function makeDeleteCompanyUseCase() {
  const companiesRepository = new PrismaCompaniesRepository()
  return new DeleteCompanyUseCase(companiesRepository)
}
