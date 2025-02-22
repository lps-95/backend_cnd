// src/application/use-cases/employee/add-employee.use-case.ts
import { Employee, UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { ConflictException, Injectable } from '@nestjs/common';

@Injectable()
export class CreateEmployeeUseCase {
  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  async execute(
    userId: string,
    companyId: string,
    role: UserRole,
  ): Promise<Employee> {
    const existing = await this.employeeRepository.findByUserAndCompany(
      userId,
      companyId,
    );
    if (existing) {
      throw new ConflictException('Usuário já está associado a essa empresa.');
    }
    const employee = Employee.create(userId, companyId, role);
    return this.employeeRepository.add(employee);
  }
}
