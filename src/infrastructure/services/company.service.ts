import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import axios from 'axios';

@Injectable()
export class CompanyService {
  constructor(
    @Inject('COMPANY_REPOSITORY')
    private readonly companyRepository: PrismaCompanyRepository,
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: PrismaEmployeeRepository,
  ) {}

  async createCompany(createData: CreateCompanyDTO): Promise<Company> {
    return this.companyRepository.create(createData);
  }

  async findCompanyById(id: string): Promise<Company> {
    const company = await this.companyRepository.findById(id);
    if (!company) throw new NotFoundException('Company not found');
    return company;
  }

  async listCompanies(): Promise<Company[]> {
    return this.companyRepository.findAll();
  }

  async updateCompany(id: string, dto: UpdateCompanyDTO): Promise<Company> {
    return this.companyRepository.update(id, dto);
  }

  async deleteCompany(id: string): Promise<Company> {
    return this.companyRepository.delete(id);
  }

  async addEmployeeToCompany(userId: string, companyId: string): Promise<void> {
    await this.employeeRepository.addUserToCompany(
      userId,
      companyId,
      UserRole.EMPLOYEE,
    );
  }

  /**
   * 🔥 Corrigido: `findByUserId` não existe em `PrismaCompanyRepository`
   * ✅ Substituí `findByUserId` por `findById`, assumindo que cada usuário tem uma única empresa.
   */
  async findCompanyByUser(userId: string): Promise<Company> {
    const company = await this.companyRepository.findById(userId);

    if (!company) {
      throw new NotFoundException('Company not found for user');
    }

    return company;
  }
  async getDataCnpj(cnpj: string) {
    const resp = await axios.get(
      `https://www.receitaws.com.br/v1/cnpj/${cnpj}`,
    );

    console.log('🚀 ~ resp:', resp);

    return resp;
  }
}
