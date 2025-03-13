// src/application/use-cases/employee/delete-employee.use-case.ts
import { Employee } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class DeleteEmployeeUseCase {
  constructor(
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async execute(employeeId: string): Promise<Employee> {
    const employee = await this.employeeRepository.findByUserId(employeeId);
    if (!employee) {
      throw new NotFoundException('Funcionário não encontrado.');
    }
    // Aqui você pode implementar um soft delete, atualizando um campo "deletedAt", ou fazer um hard delete
    return this.employeeRepository.delete(employeeId);
  }
}
