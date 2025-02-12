import type { CompaniesRepository } from '@/repositories/company/companies-repository'
import { CompanyNotFoundError } from '../errors/company-not-found-error'

export class DeleteCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute(companyId: string): Promise<void> {
    const company = await this.companiesRepository.findById(companyId)

    if (!company) {
      throw new CompanyNotFoundError()
    }

    await this.companiesRepository.delete(companyId)
  }
}
