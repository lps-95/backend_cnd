// src/domain/company/use-case/delete-company/delete-company.ts
import type { CompaniesRepository } from '@/domain/company/repositories/companies-repository'
import { CompanyNotFoundError } from '../../errors/company-not-found-error'
import { CompanyDeleteError } from '../../errors/delete-company-error'

export class DeleteCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute(companyId: string): Promise<void> {
    const company = await this.companiesRepository.findById(companyId)

    if (!company) {
      throw new CompanyNotFoundError()
    }

    // Tente deletar a empresa e trate possíveis erros
    try {
      await this.companiesRepository.delete(companyId)
    } catch (error) {
      throw new CompanyDeleteError() // Erro genérico, você pode customizar
    }
  }
}
