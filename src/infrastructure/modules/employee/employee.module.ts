// src/modules/employee/employee.module.ts

import { AddEmployeeUseCase } from '@/application/employee/use-cases/add-employee.use-case';
import { ListEmployeesUseCase } from '@/application/employee/use-cases/list-employees.use-case';
import { DeleteEmployeeUseCase } from '@/application/employee/use-cases/remove-employee.use-case';
import { UpdateEmployeeRoleUseCase } from '@/application/employee/use-cases/update-employee-role.use-case';

import { CaslAbilityFactory } from '@/infrastructure/casl/casl-ability.factory';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import { EmployeeController } from '@/interfaces/http/employee/employee.controller';
import { Module } from '@nestjs/common';

@Module({
  controllers: [EmployeeController],
  providers: [
    // Use cases
    AddEmployeeUseCase,
    UpdateEmployeeRoleUseCase,
    DeleteEmployeeUseCase,
    ListEmployeesUseCase,
    // Serviços
    EmployeeService,
    CaslAbilityFactory,
    PrismaEmployeeRepository,
  ],
  exports: [
    AddEmployeeUseCase,
    UpdateEmployeeRoleUseCase,
    DeleteEmployeeUseCase,
    ListEmployeesUseCase,
    EmployeeService,
    CaslAbilityFactory,
    PrismaEmployeeRepository,
  ],
})
export class EmployeeModule {}
