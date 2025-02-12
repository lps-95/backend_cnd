import type { CompaniesRepository } from '@/repositories/company/companies-repository'


export class DeleteCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute(companyId: string): Promise<void> {
    const company = await this.companiesRepository.findById(companyId)

    if (!company) {
      throw new Error('Empresa não encontrada.')
    }

    await this.companiesRepository.delete(companyId)
  }
}
