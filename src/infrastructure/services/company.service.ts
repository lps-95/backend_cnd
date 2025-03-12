// src/infrastructure/services/company.service.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/company/dtos/company.dto';
import { Company } from '@/domain/entities/company.entity';
import { UserRole } from '@/domain/entities/employee.entity';
import { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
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
    // Cria a empresa usando o repositório
    return this.companyRepository.create(createData);
  }

  async findCompanyById(id: string): Promise<Company> {
    const company = await this.companyRepository.findById(id);
    if (!company) {
      throw new NotFoundException('Company not found');
    }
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
    // Aqui usamos o repositório de Employee para associar o usuário à empresa com o papel padrão de EMPLOYEE
    await this.employeeRepository.addUserToCompany(
      userId,
      companyId,
      UserRole.EMPLOYEE,
    );
  }

  async findCompanyByUser(userId: string): Promise<Company> {
    // Exemplo: se cada usuário tiver uma única empresa associada, usamos o ID do usuário para buscar a empresa.
    const company = await this.companyRepository.findById(userId);
    if (!company) {
      throw new NotFoundException('Company not found for user');
    }
    return company;
  }

  async getDataCnpj(cnpj: string): Promise<any> {
    try {
      const response = await axios.get(
        `https://www.receitaws.com.br/v1/cnpj/${cnpj}`,
      );
      console.log('🚀 ~ CNPJ API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter dados do CNPJ:', error);
      throw new InternalServerErrorException('Error retrieving CNPJ data');
    }
  }
}
