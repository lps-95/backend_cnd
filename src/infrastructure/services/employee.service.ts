import {
  CreateEmployeeDTO,
  UpdateEmployeeDTO,
} from '@/application/dtos/employee.dto';
import { Employee } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class EmployeeService {
  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  async createEmployee(
    companyId: string,
    dto: CreateEmployeeDTO,
  ): Promise<Employee> {
    // Usa o método correto: addUserToCompany
    return this.employeeRepository.addUserToCompany(
      dto.userId,
      companyId,
      dto.role,
    );
  }

  async listEmployees(companyId: string): Promise<Employee[]> {
    return this.employeeRepository.findByCompany(companyId);
  }

  async updateEmployee(
    // companyId não é necessário aqui se o repositório já localiza pelo employeeId
    _companyId: string,
    employeeId: string,
    dto: UpdateEmployeeDTO,
  ): Promise<Employee> {
    const employee = await this.employeeRepository.update(employeeId, dto);
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
    return employee;
  }

  async removeEmployee(
    // companyId não é necessário para deleção se o repositório usa apenas o employeeId
    _companyId: string,
    employeeId: string,
  ): Promise<Employee> {
    return this.employeeRepository.delete(employeeId);
  }
}
