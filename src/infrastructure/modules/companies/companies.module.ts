// src/modules/company/company.module.ts
import { CreateCompanyUseCase } from '@/application/company/use-cases/create-company.use-case';
import { DeleteCompanyUseCase } from '@/application/company/use-cases/delete-company.use-case';
import { GetCompanyUseCase } from '@/application/company/use-cases/get-company.use-case';
import { ListCompaniesUseCase } from '@/application/company/use-cases/list-companies.use-case';
import { UpdateCompanyUseCase } from '@/application/company/use-cases/update-company.use-case';
import { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { CompanyService } from '@/infrastructure/services/company.service';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import { CompanyController } from '@/interfaces/http/company/companies.controller';
import { Module } from '@nestjs/common';
import { EmployeeModule } from '../employee/employee.module';

@Module({
  imports: [EmployeeModule],
  controllers: [CompanyController],
  providers: [
    CreateCompanyUseCase,
    GetCompanyUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    ListCompaniesUseCase,
    CompanyService,
    EmployeeService,
    { provide: 'COMPANY_REPOSITORY', useClass: PrismaCompanyRepository },
    { provide: 'EMPLOYEE_REPOSITORY', useClass: PrismaEmployeeRepository },
  ],
  exports: [
    CreateCompanyUseCase,
    GetCompanyUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    ListCompaniesUseCase,
    CompanyService,
    EmployeeService,
    { provide: 'COMPANY_REPOSITORY', useClass: PrismaCompanyRepository },
    { provide: 'EMPLOYEE_REPOSITORY', useClass: PrismaEmployeeRepository },
  ],
})
export class CompanyModule {}
