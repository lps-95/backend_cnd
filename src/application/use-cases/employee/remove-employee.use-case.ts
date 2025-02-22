// src/application/use-cases/employee/remove-employee.use-case.ts
import { Employee } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class RemoveEmployeeUseCase {
  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  async execute(employeeId: string): Promise<Employee> {
    return this.employeeRepository.remove(employeeId);
  }
}
