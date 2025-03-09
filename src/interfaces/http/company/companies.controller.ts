// src/interfaces/http/company/company.controller.ts
import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto';
import { CreateCompanyUseCase } from '@/application/use-cases/company/create-company.use-case';
import { DeleteCompanyUseCase } from '@/application/use-cases/company/delete-company.use-case';
import { GetCompanyUseCase } from '@/application/use-cases/company/get-company.use-case';
import { ListCompaniesUseCase } from '@/application/use-cases/company/list-companies.use-case';
import { UpdateCompanyUseCase } from '@/application/use-cases/company/update-company.use-case';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import { CompanyService } from '@/infrastructure/services/company.service';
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
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    // outros campos, se necessário
  };
}

@ApiTags('Companies')
@Controller('companies')
@UsePipes(new ValidationPipe({ transform: true }))
export class CompanyController {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
    private readonly updateCompanyUseCase: UpdateCompanyUseCase,
    private readonly deleteCompanyUseCase: DeleteCompanyUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
    private readonly service: CompanyService,
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cria uma nova empresa' })
  @ApiBody({ type: CreateCompanyDTO })
  @ApiResponse({ status: 201, description: 'Empresa criada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  async create(
    @Body() data: CreateCompanyDTO,
    @Req() req: AuthenticatedRequest,
  ) {
    const creatorUserId = req.user.id;
    return this.createCompanyUseCase.execute(data, creatorUserId);
  }

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Lista todas as empresas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de empresas retornada com sucesso.',
  })
  async list() {
    return this.listCompaniesUseCase.execute();
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Obtém os detalhes de uma empresa' })
  @ApiResponse({
    status: 200,
    description: 'Dados da empresa retornados com sucesso.',
  })
  async get(@Param('id') id: string) {
    return this.getCompanyUseCase.execute(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Atualiza os dados de uma empresa' })
  @ApiBody({ type: UpdateCompanyDTO })
  @ApiResponse({ status: 200, description: 'Empresa atualizada com sucesso.' })
  async update(@Param('id') id: string, @Body() data: UpdateCompanyDTO) {
    return this.updateCompanyUseCase.execute(id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Remove (soft delete) uma empresa' })
  @ApiResponse({ status: 200, description: 'Empresa removida com sucesso.' })
  async delete(@Param('id') id: string) {
    return this.deleteCompanyUseCase.execute(id);
  }

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Lista todas as empresas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de empresas retornada com sucesso.',
  })
  async list2(@Param('cnpj') cnpj: string) {
    return this.service.getDataCnpj(cnpj);
  }
}
