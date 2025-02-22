// src/interfaces/http/company/company.controller.ts

import type {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto';
import { CreateCompanyUseCase } from '@/application/use-cases/company/create-company.use-case';
import { DeleteCompanyUseCase } from '@/application/use-cases/company/delete-company.use-case';
import { GetCompanyUseCase } from '@/application/use-cases/company/get-company.use-case';
import { ListCompaniesUseCase } from '@/application/use-cases/company/list-companies.use-case';
import { UpdateCompanyUseCase } from '@/application/use-cases/company/update-company.use-case';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

@Controller('companies')
@UsePipes(new ValidationPipe({ transform: true }))
@UseGuards(AuthGuard)
export class CompanyController {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
    private readonly updateCompanyUseCase: UpdateCompanyUseCase,
    private readonly deleteCompanyUseCase: DeleteCompanyUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
  ) {}

  @Post()
  async create(@Body() data: CreateCompanyDTO) {
    return this.createCompanyUseCase.execute(data);
  }

  @Get()
  async list() {
    return this.listCompaniesUseCase.execute();
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.getCompanyUseCase.execute(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: UpdateCompanyDTO) {
    return this.updateCompanyUseCase.execute(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.deleteCompanyUseCase.execute(id);
  }
}
