// src/infrastructure/services/company.service.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto'; // Adicionando o tipo correto
import { Company } from '@/domain/entities/company.entity';
import { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';

@Injectable()
export class CompanyService {
  constructor(
    private readonly companyRepository: PrismaCompanyRepository,
    private readonly employeeRepository: PrismaEmployeeRepository,
  ) {}

  async createCompany(createData: CreateCompanyDTO): Promise<Company> {
    return this.companyRepository.create(createData); // Passando diretamente como o esperado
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

  async findCompanyByUser(userId: string): Promise<Company> {
    const companies = await this.companyRepository.findByUserId(userId);
    if (!companies || companies.length === 0) {
      throw new NotFoundException('Company not found for user');
    }
    return companies[0];
  }
}
