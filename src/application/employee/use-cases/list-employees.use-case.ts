// src/application/use-cases/employee/list-employees.use-case.ts
import { Employee } from '@/domain/entities/employee.entity';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ListEmployeesUseCase {
  constructor(private readonly employeeRepository: PrismaEmployeeRepository) {}

  async execute(companyId: string): Promise<Employee[]> {
    return this.employeeRepository.findByCompany(companyId);
  }
}
