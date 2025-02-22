// src/application/use-cases/employee/list-employees.use-case.ts
import { Employee } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ListEmployeesUseCase {
  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  async execute(companyId: string): Promise<Employee[]> {
    return this.employeeRepository.findByCompany(companyId);
  }
}
