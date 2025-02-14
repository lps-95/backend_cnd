// src/use-cases/factories/make-register-company-use-case.ts
import { PrismaCompaniesRepository } from '@/domain/company/repositories/prisma/prisma-companies-repository'
import { RegisterCompanyUseCase } from '@/domain/company/use-case/register-company/register-company-use-case'
import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'

export function makeRegisterCompanyUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const companiesRepository = new PrismaCompaniesRepository()
  const registerCompanyUseCase = new RegisterCompanyUseCase(
    usersRepository,
    companiesRepository
  )

  return registerCompanyUseCase
}
