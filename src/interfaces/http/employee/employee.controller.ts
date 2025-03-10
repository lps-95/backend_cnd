
import type { CreateEmployeeDTO, UpdateEmployeeDTO } from '@/application/employee/dtos/employee.dto';
import { CreateEmployeeUseCase } from '@/application/employee/use-cases/create-employee.use-case';
import { ListEmployeesUseCase } from '@/application/employee/use-cases/list-employees.use-case';
import { DeleteEmployeeUseCase } from '@/application/employee/use-cases/remove-employee.use-case';
import { UpdateEmployeeRoleUseCase } from '@/application/employee/use-cases/update-employee-role.use-case';
import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';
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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Employees')
@ApiBearerAuth()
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
  async create(
    @Param('companyId') companyId: string,
    @Body() data: CreateEmployeeDTO,
  ) {
    // Agora passa os 3 argumentos: userId, companyId e role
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
  async update(
    @Param('companyId') companyId: string, // Se necessário, pode ser usado para validações internas
    @Param('id') employeeId: string,
    @Body() data: UpdateEmployeeDTO,
  ) {
    // Se o use-case de updateEmployeeRole espera apenas (employeeId, role), passe apenas esses:
    if (!data.role) {
      throw new Error('Role é obrigatório para atualização.');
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
  async delete(
    @Param('companyId') companyId: string, // Se o repositório não precisar, esse parâmetro pode ser ignorado
    @Param('id') employeeId: string,
  ) {
    // Se o use-case deleteEmployee espera somente employeeId:
    return this.deleteEmployeeUseCase.execute(employeeId);
  }
}
