// src/application/use-cases/employee/update-employee-role.use-case.ts
import { Employee,UserRole } from '@/domain/entities/employee.entity';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Injectable,NotFoundException } from '@nestjs/common';

@Injectable()
export class UpdateEmployeeRoleUseCase {
  constructor(private readonly employeeRepository: PrismaEmployeeRepository) {}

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
