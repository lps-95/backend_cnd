import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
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
import { Roles } from '@/infrastructure/auth/decorators/role.decorator';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { PoliciesGuard } from '@/infrastructure/auth/guards/policies.guard';
import { EmployeeService } from '@/infrastructure/services/employee.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    employees?: { companyId: string; role: UserRole }[];
  };
}

@ApiTags('Employees')
@ApiBearerAuth()
@Controller('companies/:companyId/employees')
@UseGuards(JwtAuthGuard, PoliciesGuard) // 🔐 Proteção Global
@Roles(UserRole.ADMIN) // 🔒 Apenas ADMIN pode gerenciar empregados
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
    @Body() createEmployeeDto: CreateEmployeeDTO,
    @Req() req: AuthenticatedRequest,
  ) {
    // 🛡️ Verifica se o usuário autenticado é ADMIN na empresa
    this.ensureUserHasCompanyPermission(req, companyId);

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
    // 🛡️ Verifica se o usuário autenticado é ADMIN na empresa
    this.ensureUserHasCompanyPermission(req, companyId);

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
    // 🛡️ Verifica se o usuário autenticado é ADMIN na empresa
    this.ensureUserHasCompanyPermission(req, companyId);

    return this.employeeService.deleteEmployee(employeeId);
  }

  /**
   * 🛡️ Verifica se o usuário tem permissão para gerenciar a empresa
   */
  private ensureUserHasCompanyPermission(
    req: AuthenticatedRequest,
    companyId: string,
  ) {
    const currentEmployee = req.user.employees?.find(
      (emp) => emp.companyId === companyId,
    );

    if (!currentEmployee || currentEmployee.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Você não tem permissão para gerenciar empregados desta empresa.',
      );
    }
  }
}
