import { CreateCompanyDTO } from '@/application/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { UserRole } from '@/domain/entities/employee.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CompanyAlreadyExistsException } from '@/application/exceptions/company/company-already-exists.exception';
import { CompanyNameRequiredException } from '@/application/exceptions/company/company-name-required.exception';
import { CompanyFantasyNameRequiredException } from '@/application/exceptions/company/company-fantasy-name-required.exception';
import { InvalidCNPJException } from '@/application/exceptions/company/invalid-cnpj.exception';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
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
