// src/application/use-cases/company/create-company.use-case.ts
import { CreateCompanyDTO } from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { UserRole } from '@/domain/entities/employee.entity';
import { ICompanyRepository } from '@/domain/repositories/company.repository';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { CNPJ } from '@/domain/value-objects/cnpj.vo';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: ICompanyRepository,
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async execute(
    data: CreateCompanyDTO,
    creatorUserId: string,
  ): Promise<Company> {
    if (!data.name.trim()) {
      throw new BadRequestException('Nome da empresa é obrigatório.');
    }
    if (!data.fantasyName.trim()) {
      throw new BadRequestException('Nome fantasia é obrigatório.');
    }
    let cnpjValue: string;
    try {
      cnpjValue = CNPJ.create(data.cnpj).value;
    } catch (error) {
      throw new BadRequestException('CNPJ inválido.');
    }

    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    const existingCompany = await this.companyRepository.findBySlug(slug);
    if (existingCompany) {
      throw new ConflictException('Empresa já cadastrada.');
    }

    // Cria a empresa com os dados e o CNPJ padronizado
    const company = await this.companyRepository.create({
      ...data,
      cnpj: cnpjValue,
      slug,
    });

    console.log(`Empresa criada com ID: ${company.id}`);

    try {
      // Associa o usuário criador à empresa com papel ADMIN
      const employee = await this.employeeRepository.addUserToCompany(
        creatorUserId,
        company.id,
        UserRole.ADMIN,
      );
      console.log(
        `Usuário ${creatorUserId} associado à empresa ${company.id} como ADMIN.`,
        employee,
      );
    } catch (error) {
      console.error('Erro ao associar usuário à empresa:', error);
      throw new InternalServerErrorException(
        'Erro ao associar usuário à empresa.',
      );
    }

    return company;
  }
}
