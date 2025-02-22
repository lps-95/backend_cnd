import {
  CreateCompanyDTO,
  UpdateCompanyDTO,
} from '@/application/dtos/company.dto';
import { CreateCompanyUseCase } from '@/application/use-cases/company/create-company.use-case';
import { DeleteCompanyUseCase } from '@/application/use-cases/company/delete-company.use-case';
import { GetCompanyUseCase } from '@/application/use-cases/company/get-company.use-case';
import { ListCompaniesUseCase } from '@/application/use-cases/company/list-companies.use-case';
import { UpdateCompanyUseCase } from '@/application/use-cases/company/update-company.use-case';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Empresas')
@Controller('companies')
@UsePipes(new ValidationPipe({ transform: true }))
export class CompanyController {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
    private readonly updateCompanyUseCase: UpdateCompanyUseCase,
    private readonly deleteCompanyUseCase: DeleteCompanyUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma nova empresa' })
  @ApiResponse({ status: 201, description: 'Empresa criada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  async create(@Body() data: CreateCompanyDTO) {
    return this.createCompanyUseCase.execute(data);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todas as empresas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de empresas retornada com sucesso.',
  })
  async list() {
    return this.listCompaniesUseCase.execute();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtém os detalhes de uma empresa' })
  @ApiResponse({
    status: 200,
    description: 'Dados da empresa retornados com sucesso.',
  })
  @ApiResponse({ status: 404, description: 'Empresa não encontrada.' })
  async get(@Param('id') id: string) {
    return this.getCompanyUseCase.execute(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza os dados de uma empresa' })
  @ApiResponse({ status: 200, description: 'Empresa atualizada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  async update(@Param('id') id: string, @Body() data: UpdateCompanyDTO) {
    return this.updateCompanyUseCase.execute(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Realiza o soft delete de uma empresa' })
  @ApiResponse({ status: 200, description: 'Empresa removida com sucesso.' })
  @ApiResponse({ status: 404, description: 'Empresa não encontrada.' })
  async delete(@Param('id') id: string) {
    return this.deleteCompanyUseCase.execute(id);
  }
}
