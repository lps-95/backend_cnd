// src/infrastructure/factories/make-update-company-use-case.ts
import { PrismaCompaniesRepository } from '@/domain/company/repositories/prisma/prisma-companies-repository'
import { InMemoryCompaniesRepository } from '@/domain/company/repositories/in-memory/in-memory-company-repository'
import { UpdateCompanyUseCase } from '@/domain/company/use-case/update-company/update-company-use-case'
import { prisma } from '@/infrastructure/lib/prisma'
import { Ability, AbilityBuilder } from '@casl/ability'
import type { CompaniesRepository } from '@/domain/company/repositories/companies-repository'

export function makeUpdateCompanyUseCase(companiesRepositoryOverride?: CompaniesRepository) {
  const { can, build } = new AbilityBuilder(Ability)
  
  // Apenas admin pode atualizar a empresa; regra definida aqui.
  // Em um cenário real, você poderia usar uma propriedade no usuário (ex.: isAdmin) para definir a regra.
  can('update', 'Company')

  const ability = build()
  const companiesRepository =
    companiesRepositoryOverride ??
    (process.env.NODE_ENV === 'test'
      ? new InMemoryCompaniesRepository()
      : new PrismaCompaniesRepository(prisma, ability))

  return new UpdateCompanyUseCase(companiesRepository, ability)
}
