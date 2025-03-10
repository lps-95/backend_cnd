import { CreateCompanyDTO } from '@/application/company/dtos/company.dto';
import { InvalidCNPJException } from '@/application/company/exceptions/invalid-cnpj.exception';

import { Company } from '@/domain/entities/company.entity';
import { UserRole } from '@/domain/entities/employee.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CompanyAlreadyExistsException } from '../exceptions/company-already-exists.exception';
import { CompanyFantasyNameRequiredException } from '../exceptions/company-fantasy-name-required.exception';
import { CompanyNameRequiredException } from '../exceptions/company-name-required.exception';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeService: EmployeeService,
  ) {}

  async execute(
    data: CreateCompanyDTO,
    creatorUserId: string,
  ): Promise<Company> {
    // Validação dos campos obrigatórios usando exceptions customizadas
    if (!data.name || data.name.trim() === '') {
      throw new CompanyNameRequiredException();
    }
    if (!data.fantasyName || data.fantasyName.trim() === '') {
      throw new CompanyFantasyNameRequiredException();
    }
    if (!this.validateCNPJ(data.cnpj)) {
      throw new InvalidCNPJException();
    }

    // Verifica duplicidade com base no slug (nome formatado)
    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    const existingCompany = await this.companyRepository.findBySlug(slug);
    if (existingCompany) {
      throw new CompanyAlreadyExistsException();
    }

    // Cria a empresa
    const company = await this.companyRepository.create(data);

    try {
      // Associa o usuário criador à empresa com papel ADMIN
      await this.employeeService.addUserToCompany(
        creatorUserId,
        company.id,
        UserRole.ADMIN,
      );
    } catch (error) {
      console.error('Erro ao associar usuário à empresa:', error);
      throw new InternalServerErrorException(
        'Erro ao associar usuário à empresa.',
      );
    }

    return company;
  }

  private validateCNPJ(cnpj: string): boolean {
    // Remove caracteres não numéricos e verifica se tem 14 dígitos
    const numericCNPJ = cnpj.replace(/\D/g, '');
    return numericCNPJ.length === 14;
  }
}
