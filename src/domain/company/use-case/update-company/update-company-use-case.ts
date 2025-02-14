import { CompanyNotFoundError } from '@/domain/company/errors/company-not-found-error'
import { CompaniesRepository } from '@/domain/company/repositories/companies-repository'
import { Ability, subject } from '@casl/ability'
import { Company } from '@prisma/client'

interface UpdateCompanyRequest {
  companyId: string
  name?: string
  cnpj?: string
  phone?: string
  cep?: string
  address?: string
  address_number?: string
  complement?: string
  district?: string
  city?: string
  state?: string
  country?: string
}

interface UpdateCompanyResponse {
  company: Company
}

export class UpdateCompanyUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private ability: Ability
  ) {}

  async execute({
    companyId,
    name,
    cnpj,
    phone,
    cep,
    address,
    address_number,
    complement,
    district,
    city,
    state,
    country,
  }: UpdateCompanyRequest): Promise<UpdateCompanyResponse> {
    // Busca a empresa
    const company = await this.companiesRepository.findById(companyId)
    if (!company) {
      throw new CompanyNotFoundError()
    }

    // Usa subject() para definir o tipo e permitir a verificação de permissão
    if (!this.ability.can('update', subject('Company', company))) {
      throw new Error('You do not have permission to update this company')
    }

    // Atualiza os dados da empresa
    const updatedCompany = await this.companiesRepository.update(companyId, {
      name,
      cnpj,
      phone,
      cep,
      address,
      address_number,
      complement,
      district,
      city,
      state,
      country,
      updated_at: new Date(),
    })

    return { company: updatedCompany }
  }
}
