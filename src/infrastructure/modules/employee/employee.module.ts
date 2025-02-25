// src/modules/employee/employee.module.ts
import { CreateEmployeeUseCase } from '@/application/use-cases/employee/create-employee.use-case';
import { ListEmployeesUseCase } from '@/application/use-cases/employee/list-employees.use-case';
import { DeleteEmployeeUseCase } from '@/application/use-cases/employee/remove-employee.use-case';

import { UpdateEmployeeRoleUseCase } from '@/application/use-cases/employee/update-employee-role.use-case';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import { EmployeeController } from '@/interfaces/http/employee/employee.controller';
import { Module } from '@nestjs/common';

@Module({
  controllers: [EmployeeController],
  providers: [
    CreateEmployeeUseCase,
    UpdateEmployeeRoleUseCase,
    DeleteEmployeeUseCase,
    ListEmployeesUseCase,
    PrismaService,
    EmployeeService,
    { provide: 'EMPLOYEE_REPOSITORY', useClass: PrismaEmployeeRepository },
  ],
  exports: [EmployeeService, 'EMPLOYEE_REPOSITORY'],
})
export class EmployeeModule {}
