// src/modules/company/company.module.ts
import { CreateCompanyUseCase } from '@/application/use-cases/company/create-company.use-case';
import { DeleteCompanyUseCase } from '@/application/use-cases/company/delete-company.use-case';
import { GetCompanyUseCase } from '@/application/use-cases/company/get-company.use-case';
import { ListCompaniesUseCase } from '@/application/use-cases/company/list-companies.use-case';
import { UpdateCompanyUseCase } from '@/application/use-cases/company/update-company.use-case';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { CompanyController } from '@/interfaces/http/company/companies.controller';

import { Module } from '@nestjs/common';

@Module({
  controllers: [CompanyController],
  providers: [
    CreateCompanyUseCase,
    GetCompanyUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    ListCompaniesUseCase,
    PrismaService,
    {
      provide: 'COMPANY_REPOSITORY',
      useClass: PrismaCompanyRepository, // ou useInMemoryCompanyRepository em testes
    },
  ],
  // Exporte apenas os providers que precisam ser compartilhados com outros módulos (não controllers)
  exports: [
    CreateCompanyUseCase,
    GetCompanyUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    ListCompaniesUseCase,
    { provide: 'COMPANY_REPOSITORY', useClass: PrismaCompanyRepository },
  ],
})
export class CompanyModule {}
