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
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';

import {
  CreateEmployeeDTO,
  UpdateEmployeeDTO,
} from '@/application/employee/dtos/employee.dto';
import { UserRole } from '@/domain/entities/employee.entity';
import { AuthGuard } from '@/infrastructure/auth/guards/auth.guard';
import { EmployeeService } from '@/infrastructure/services/employee.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    // No token, vamos supor que o payload inclua um array de associações:
    employees?: { companyId: string; role: UserRole }[];
  };
}

@ApiTags('Employees')
@ApiBearerAuth()
@Controller('companies/:companyId/employees')
@UseGuards(AuthGuard)
@UsePipes(new ValidationPipe({ transform: true }))
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @ApiOperation({ summary: 'Adiciona um novo empregado à empresa' })
  @ApiResponse({
    status: 201,
    description: 'Empregado adicionado com sucesso.',
  })
  async create(
    @Param('companyId') companyId: string,
    @Req() req: AuthenticatedRequest,
    @Body() createEmployeeDto: CreateEmployeeDTO,
  ) {
    // Verifica se o usuário autenticado é ADMIN na empresa
    const currentEmployee = req.user.employees?.find(
      (emp) => emp.companyId === companyId,
    );
    if (!currentEmployee || currentEmployee.role !== UserRole.ADMIN) {
      throw new Error('Você não tem permissão para adicionar empregados.');
    }
    return this.employeeService.addEmployee(companyId, createEmployeeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todos os empregados da empresa' })
  @ApiResponse({
    status: 200,
    description: 'Lista de empregados retornada com sucesso.',
  })
  async list(@Param('companyId') companyId: string) {
    return this.employeeService.listEmployees(companyId);
  }

  @Patch(':employeeId')
  @ApiOperation({ summary: 'Atualiza os dados de um empregado' })
  @ApiResponse({
    status: 200,
    description: 'Empregado atualizado com sucesso.',
  })
  async update(
    @Param('companyId') companyId: string,
    @Param('employeeId') employeeId: string,
    @Body() updateEmployeeDto: UpdateEmployeeDTO,
    @Req() req: AuthenticatedRequest,
  ) {
    // Verifica se o usuário autenticado é ADMIN na empresa
    const currentEmployee = req.user.employees?.find(
      (emp) => emp.companyId === companyId,
    );
    if (!currentEmployee || currentEmployee.role !== UserRole.ADMIN) {
      throw new Error('Você não tem permissão para atualizar empregados.');
    }
    return this.employeeService.updateEmployee(employeeId, updateEmployeeDto);
  }

  @Delete(':employeeId')
  @ApiOperation({ summary: 'Remove um empregado da empresa' })
  @ApiResponse({ status: 200, description: 'Empregado removido com sucesso.' })
  async delete(
    @Param('companyId') companyId: string,
    @Param('employeeId') employeeId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    // Verifica se o usuário autenticado é ADMIN na empresa
    const currentEmployee = req.user.employees?.find(
      (emp) => emp.companyId === companyId,
    );
    if (!currentEmployee || currentEmployee.role !== UserRole.ADMIN) {
      throw new Error('Você não tem permissão para remover empregados.');
    }
    return this.employeeService.deleteEmployee(employeeId);
  }
}
