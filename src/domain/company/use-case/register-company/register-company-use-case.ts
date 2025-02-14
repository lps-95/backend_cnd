// src/use-cases/register-company/register-company.ts
import { UserNotFoundError } from '@/domain/user/errors/user-not-found-error'
import type { UsersRepository } from '@/domain/user/repositories/users-repository'

import { Company } from '@prisma/client'
import { CompanyAlreadyExistsError } from '../../errors/company-already-exists-error'
import type { CompaniesRepository } from '../../repositories/companies-repository'

interface RegisterCompanyRequest {
  user_id: string
  name: string
  cnpj: string
}

interface RegisterCompanyResponse {
  company: Company
}

export class RegisterCompanyUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository
  ) {}

  async execute({
    user_id,
    name,
    cnpj,
  }: RegisterCompanyRequest): Promise<RegisterCompanyResponse> {
    // Verifica se o usuário existe
    const userExists = await this.usersRepository.findById(user_id)
    if (!userExists) {
      throw new UserNotFoundError() // Lança erro se usuário não existir
    }

    // Verifica se já existe uma empresa com o mesmo CNPJ
    const existingCompany = await this.companiesRepository.findByCNPJ(cnpj)
    if (existingCompany) {
      throw new CompanyAlreadyExistsError() // Lança erro se CNPJ já registrado
    }

    // Cria a empresa associada ao usuário
    const company = await this.companiesRepository.create({
      owner: { connect: { id: user_id } },
      name,
      cnpj,
    })

    return { company }
  }
}
