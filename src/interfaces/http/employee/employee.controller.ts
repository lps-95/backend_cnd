import {
  UpdateEmployeeDTO,
  type CreateEmployeeDTO,
} from '@/application/dtos/employee.dto';
import type { CreateEmployeeUseCase } from '@/application/use-cases/employee/create-employee.use-case';
import { ListEmployeesUseCase } from '@/application/use-cases/employee/list-employees.use-case';
import { DeleteEmployeeUseCase } from '@/application/use-cases/employee/remove-employee.use-case';
import type { UpdateEmployeeRoleUseCase } from '@/application/use-cases/employee/update-employee-role.use-case';
import { AuthGuard } from '@/infrastructure/guards/auth.guard';
import {
  BadRequestException,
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
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Funcionários')
@Controller('companies/:companyId/employees')
@UsePipes(new ValidationPipe({ transform: true }))
export class EmployeeController {
  constructor(
    private readonly createEmployeeUseCase: CreateEmployeeUseCase,
    private readonly updateEmployeeUseCase: UpdateEmployeeRoleUseCase,
    private readonly deleteEmployeeUseCase: DeleteEmployeeUseCase,
    private readonly listEmployeesUseCase: ListEmployeesUseCase,
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Associa um usuário à empresa como funcionário' })
  @ApiResponse({
    status: 201,
    description: 'Funcionário adicionado com sucesso.',
  })
  @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
  async create(
    @Param('companyId') companyId: string,
    @Body() data: CreateEmployeeDTO,
  ) {
    return this.createEmployeeUseCase.execute(
      data.userId,
      companyId,
      data.role,
    );
  }

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Lista todos os funcionários de uma empresa' })
  @ApiResponse({
    status: 200,
    description: 'Lista de funcionários retornada com sucesso.',
  })
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
  async list(@Param('companyId') companyId: string) {
    return this.listEmployeesUseCase.execute(companyId);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Atualiza os dados de um funcionário' })
  @ApiResponse({
    status: 200,
    description: 'Funcionário atualizado com sucesso.',
  })
  @ApiResponse({
    status: 400,
    description: 'Role é obrigatório para atualizar o funcionário.',
  })
  async update(
    @Param('companyId') companyId: string,
    @Param('id') employeeId: string,
    @Body() data: UpdateEmployeeDTO,
  ) {
    if (!data.role) {
      throw new BadRequestException(
        'Role é obrigatório para atualizar o funcionário.',
      );
    }
    return this.updateEmployeeUseCase.execute(employeeId, data.role);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Remove um funcionário da empresa' })
  @ApiResponse({
    status: 200,
    description: 'Funcionário removido com sucesso.',
  })
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
  async delete(
    @Param('companyId') companyId: string,
    @Param('id') employeeId: string,
  ) {
    return this.deleteEmployeeUseCase.execute(employeeId);
  }
}
