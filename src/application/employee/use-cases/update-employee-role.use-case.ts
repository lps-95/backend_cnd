// src/application/use-cases/employee/update-employee-role.use-case.ts
import { Employee, UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class UpdateEmployeeRoleUseCase {
  constructor(
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async execute(employeeId: string, newRole: UserRole): Promise<Employee> {
    const employee = await this.employeeRepository.update(employeeId, {
      role: newRole,
    });
    if (!employee) {
      throw new NotFoundException('Funcionário não encontrado.');
    }
    return employee;
  }
}
