// src/use-cases/company/register-company.ts
import type { CompaniesRepository } from '@/repositories/company/companies-repository'
import { CompanyAlreadyExistsError } from '@/use-cases/errors/company-already-exists-error'
import type { Company } from '@prisma/client'

interface RegisterCompanyRequest {
  user_id: string
  name: string
  cnpj: string
}

interface RegisterCompanyResponse {
  company: Company
}

export class RegisterCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    user_id,
    name,
    cnpj,
  }: RegisterCompanyRequest): Promise<RegisterCompanyResponse> {
    const existingCompany = await this.companiesRepository.findByCNPJ(cnpj)
    if (existingCompany) {
      throw new CompanyAlreadyExistsError()
    }

    const company = await this.companiesRepository.create({
      owner: { connect: { id: user_id } },
      name,
      cnpj,
    })

    return { company }
  }
}
