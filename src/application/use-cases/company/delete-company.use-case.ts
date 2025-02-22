// src/application/use-cases/company/delete-company.use-case.ts
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class DeleteCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
  ) {}

  async execute(companyId: string): Promise<Company> {
    const company = await this.companyRepository.findById(companyId);
    if (!company) {
      throw new NotFoundException('Empresa não encontrada.');
    }
    return this.companyRepository.delete(companyId);
  }
}
