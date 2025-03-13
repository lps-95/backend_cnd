// src/application/use-cases/company/update-company.use-case.ts
import { UpdateCompanyDTO } from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class UpdateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
  ) {}

  async execute(companyId: string, data: UpdateCompanyDTO): Promise<Company> {
    const company = await this.companyRepository.findById(companyId);
    if (!company) {
      throw new NotFoundException('Empresa não encontrada');
    }

    // Atualiza a empresa
    return this.companyRepository.update(companyId, data);
  }
}
