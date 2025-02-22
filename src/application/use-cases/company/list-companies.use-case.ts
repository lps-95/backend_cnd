// src/application/use-cases/company/list-companies.use-case.ts
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class ListCompaniesUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
  ) {}

  async execute(): Promise<Company[]> {
    return this.companyRepository.findAll();
  }
}
