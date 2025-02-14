// src/use-cases/factories/make-register-company-use-case.ts
import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { PrismaCompaniesRepository } from '@/repositories/prisma/prisma-companies-repository'
import { RegisterCompanyUseCase } from '@/use-cases/companies/register-company'


export function makeRegisterCompanyUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const companiesRepository = new PrismaCompaniesRepository()
  const registerCompanyUseCase = new RegisterCompanyUseCase(
    usersRepository,
    companiesRepository
  )

  return registerCompanyUseCase
}
