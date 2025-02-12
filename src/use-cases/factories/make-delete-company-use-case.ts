import { PrismaCompaniesRepository } from '@/repositories/prisma/prisma-companies-repository'
import { DeleteCompanyUseCase } from '../delete-company/delete-company'


export function makeDeleteCompanyUseCase() {
  const companiesRepository = new PrismaCompaniesRepository()
  return new DeleteCompanyUseCase(companiesRepository)
}
