import {
  CreateEmployeeDTO,
  UpdateEmployeeDTO,
} from '@/application/employee/dtos/employee.dto';
import { Employee } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class EmployeeService {
  constructor(
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async addEmployee(
    companyId: string,
    createEmployeeDto: CreateEmployeeDTO,
  ): Promise<Employee> {
    // Verifica se o usuário já está associado à empresa
    const existingEmployee = await this.employeeRepository.findByUserAndCompany(
      createEmployeeDto.userId,
      companyId,
    );
    if (existingEmployee) {
      throw new NotFoundException('Empregado já associado à empresa.');
    }
    return this.employeeRepository.addUserToCompany(
      createEmployeeDto.userId,
      companyId,
      createEmployeeDto.role,
    );
  }

  async listEmployees(companyId: string): Promise<Employee[]> {
    return this.employeeRepository.findByCompany(companyId);
  }

  async updateEmployee(
    employeeId: string,
    updateEmployeeDto: UpdateEmployeeDTO,
  ): Promise<Employee> {
    return this.employeeRepository.update(employeeId, updateEmployeeDto);
  }

  async deleteEmployee(employeeId: string): Promise<Employee> {
    return this.employeeRepository.delete(employeeId);
  }
}
