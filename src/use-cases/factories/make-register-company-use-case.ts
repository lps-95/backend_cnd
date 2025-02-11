// src/use-cases/factories/make-register-company-use-case.ts
import { PrismaCompaniesRepository } from '@/repositories/prisma/prisma-companies-repository'
import { RegisterCompanyUseCase } from '../companies/register-company'

export function makeRegisterCompanyUseCase() {
  const companiesRepository = new PrismaCompaniesRepository()
  const registerCompanyUseCase = new RegisterCompanyUseCase(companiesRepository)

  return registerCompanyUseCase
}
