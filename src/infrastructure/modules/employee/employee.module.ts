// src/modules/employee/employee.module.ts
import { AddEmployeeUseCase } from '@/application/use-cases/employee/add-employee.use-case';
import { ListEmployeesUseCase } from '@/application/use-cases/employee/list-employees.use-case';
import { RemoveEmployeeUseCase } from '@/application/use-cases/employee/remove-employee.use-case';

import { UpdateEmployeeRoleUseCase } from '@/application/use-cases/employee/update-employee-role.use-case';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { EmployeeController } from '@/interfaces/http/employee/employee.controller';
import { Module } from '@nestjs/common';

@Module({
  controllers: [EmployeeController],
  providers: [
    AddEmployeeUseCase,
    UpdateEmployeeRoleUseCase,
    RemoveEmployeeUseCase,
    ListEmployeesUseCase,
    PrismaService,
    { provide: 'EMPLOYEE_REPOSITORY', useClass: PrismaEmployeeRepository },
  ],
  exports: [EmployeeController],
})
export class EmployeeModule {}
