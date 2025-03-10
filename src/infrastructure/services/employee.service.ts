import type {
  CreateEmployeeDTO,
  UpdateEmployeeDTO,
} from '@/application/employee/dtos/employee.dto';
import { Employee, type UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class EmployeeService {
  constructor(
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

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

  // Método para associar um usuário à empresa com um determinado papel
  async addUserToCompany(
    userId: string,
    companyId: string,
    role: UserRole,
  ): Promise<Employee> {
    return this.employeeRepository.addUserToCompany(userId, companyId, role);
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
