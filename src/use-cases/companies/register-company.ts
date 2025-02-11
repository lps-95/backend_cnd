import type { CompaniesRepository } from '@/repositories/company/companies-repository'
import type { UsersRepository } from '@/repositories/register-user/users-repository'
import { CompanyAlreadyExistsError } from '@/use-cases/errors/company-already-exists-error'
import { UserNotFoundError } from '@/use-cases/errors/user-not-found-error' // Adicione essa nova classe de erro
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
  constructor(
    private usersRepository: UsersRepository, // Agora verifica o usuário
    private companiesRepository: CompaniesRepository
  ) {}

  async execute({
    user_id,
    name,
    cnpj,
  }: RegisterCompanyRequest): Promise<RegisterCompanyResponse> {
    // 🔹 Verifica se o usuário realmente existe antes de criar a empresa
    const userExists = await this.usersRepository.findById(user_id)
    if (!userExists) {
      throw new UserNotFoundError() // Garante que rejeita se o usuário não existir
    }

    // 🔹 Verifica se já existe uma empresa com o mesmo CNPJ
    const existingCompany = await this.companiesRepository.findByCNPJ(cnpj)
    if (existingCompany) {
      throw new CompanyAlreadyExistsError()
    }

    // 🔹 Cria a empresa associada ao usuário dono
    const company = await this.companiesRepository.create({
      owner: { connect: { id: user_id } },
      name,
      cnpj,
    })

    return { company }
  }
}
