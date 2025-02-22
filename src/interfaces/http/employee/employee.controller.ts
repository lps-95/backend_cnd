// src/interfaces/http/employee/employee.controller.ts
import {
  AddEmployeeDTO,
  UpdateEmployeeDTO,
} from '@/application/dtos/employee.dto';
import { AddEmployeeUseCase } from '@/application/use-cases/employee/add-employee.use-case';
import type { ListEmployeesUseCase } from '@/application/use-cases/employee/list-employees.use-case';
import type { RemoveEmployeeUseCase } from '@/application/use-cases/employee/remove-employee.use-case';

import { UpdateEmployeeRoleUseCase } from '@/application/use-cases/employee/update-employee-role.use-case';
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

@Controller('employees')
@UseGuards(AuthGuard)
@UsePipes(new ValidationPipe({ transform: true }))
export class EmployeeController {
  constructor(
    private readonly addEmployeeUseCase: AddEmployeeUseCase,
    private readonly updateEmployeeRoleUseCase: UpdateEmployeeRoleUseCase,
    private readonly removeEmployeeUseCase: RemoveEmployeeUseCase,
    private readonly listEmployeesUseCase: ListEmployeesUseCase,
  ) {}

  @Post()
  async add(@Body() data: AddEmployeeDTO) {
    return this.addEmployeeUseCase.execute(
      data.userId,
      data.companyId,
      data.role,
    );
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: UpdateEmployeeDTO) {
    return this.updateEmployeeRoleUseCase.execute(id, data.role!);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.removeEmployeeUseCase.execute(id);
  }

  @Get('company/:companyId')
  async list(@Param('companyId') companyId: string) {
    return this.listEmployeesUseCase.execute(companyId);
  }
}
