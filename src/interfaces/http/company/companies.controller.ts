import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';

import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/company/dtos/company.dto';
import { CreateCompanyUseCase } from '@/application/company/use-cases/create-company.use-case';
import { DeleteCompanyUseCase } from '@/application/company/use-cases/delete-company.use-case';
import { GetCompanyUseCase } from '@/application/company/use-cases/get-company.use-case';
import { ListCompaniesUseCase } from '@/application/company/use-cases/list-companies.use-case';
import { UpdateCompanyUseCase } from '@/application/company/use-cases/update-company.use-case';
import { UserRole } from '@/domain/entities/employee.entity';
import { Roles } from '@/infrastructure/auth/decorators/role.decorator';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { PoliciesGuard } from '@/infrastructure/auth/guards/policies.guard';
import { CompanyService } from '@/infrastructure/services/company.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    employees?: { companyId: string; role: UserRole }[];
  };
}

@ApiTags('Companies')
@ApiBearerAuth()
@Controller('companies')
@UsePipes(new ValidationPipe({ transform: true }))
export class CompanyController {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
    private readonly updateCompanyUseCase: UpdateCompanyUseCase,
    private readonly deleteCompanyUseCase: DeleteCompanyUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
    private readonly companyService: CompanyService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma nova empresa' })
  @ApiBody({ type: CreateCompanyDTO })
  @ApiResponse({ status: 201, description: 'Empresa criada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() data: CreateCompanyDTO,
    @Req() req: AuthenticatedRequest,
  ) {
    const creatorUserId = req.user.id;
    return this.createCompanyUseCase.execute(data, creatorUserId);
  }

  @Get('cnpj/:cnpj')
  @ApiOperation({ summary: 'Busca dados de um CNPJ' })
  @UseGuards(JwtAuthGuard, PoliciesGuard) // 🛡️ Protege todas as rotas do controller
  @ApiResponse({
    status: 200,
    description: 'Dados do CNPJ retornados com sucesso.',
  })
  async getDataByCnpj(@Param('cnpj') cnpj: string) {
    return this.companyService.getDataCnpj(cnpj);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todas as empresas' })
  @UseGuards(JwtAuthGuard, PoliciesGuard) // 🛡️ Protege todas as rotas do controller
  @ApiResponse({
    status: 200,
    description: 'Lista de empresas retornada com sucesso.',
  })
  async list() {
    return this.listCompaniesUseCase.execute();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtém os detalhes de uma empresa' })
  @UseGuards(JwtAuthGuard, PoliciesGuard) // 🛡️ Protege todas as rotas do controller
  @ApiResponse({
    status: 200,
    description: 'Dados da empresa retornados com sucesso.',
  })
  async get(@Param('id') id: string) {
    return this.getCompanyUseCase.execute(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN) // 🔒 Apenas ADMIN pode atualizar empresa
  @ApiOperation({ summary: 'Atualiza os dados de uma empresa' })
  @UseGuards(JwtAuthGuard, PoliciesGuard) // 🛡️ Protege todas as rotas do controller
  @ApiBody({ type: UpdateCompanyDTO })
  @ApiResponse({ status: 200, description: 'Empresa atualizada com sucesso.' })
  async update(@Param('id') id: string, @Body() data: UpdateCompanyDTO) {
    return this.updateCompanyUseCase.execute(id, data);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN) // 🔒 Apenas ADMIN pode remover empresa
  @ApiOperation({ summary: 'Remove (soft delete) uma empresa' })
  @UseGuards(JwtAuthGuard, PoliciesGuard) // 🛡️ Protege todas as rotas do controller
  @ApiResponse({ status: 200, description: 'Empresa removida com sucesso.' })
  async delete(@Param('id') id: string) {
    return this.deleteCompanyUseCase.execute(id);
  }
}
