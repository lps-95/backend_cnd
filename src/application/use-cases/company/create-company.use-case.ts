import { CreateCompanyDTO } from '@/application/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { ConflictException, Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
  ) {}

  async execute(data: CreateCompanyDTO): Promise<Company> {
    // Verifica se já existe uma empresa com o mesmo slug ou nome
    const existingCompany = await this.companyRepository.findBySlug(
      data.name.toLowerCase().replace(/\s+/g, '-'),
    );
    if (existingCompany) {
      throw new ConflictException('Empresa com esse nome já existe.');
    }
    return this.companyRepository.create(data);
  }
}
