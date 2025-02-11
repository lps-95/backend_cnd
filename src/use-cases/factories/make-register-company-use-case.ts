// src/use-cases/factories/make-register-company-use-case.ts
import { PrismaCompaniesRepository } from '@/repositories/prisma/prisma-companies-repository'
import { PrismaUsersRepository } from '@/repositories/prisma/prisma-users-repository'
import { RegisterCompanyUseCase } from '../companies/register-company'

export function makeRegisterCompanyUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const companiesRepository = new PrismaCompaniesRepository()
  const registerCompanyUseCase = new RegisterCompanyUseCase(
    usersRepository,
    companiesRepository
  )

  return registerCompanyUseCase
}
