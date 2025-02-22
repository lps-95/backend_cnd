// src/domain/repositories/employee.repository.ts
import { Employee } from '@/domain/entities/employee.entity';

export interface IEmployeeRepository {
  add(employee: Employee): Promise<Employee>;
  update(employeeId: string, data: Partial<Employee>): Promise<Employee>;
  remove(employeeId: string): Promise<Employee>;
  findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<Employee | null>;
  findByCompany(companyId: string): Promise<Employee[]>;
  findByUserId(userId: string): Promise<Employee[]>;

  // Novo método para adicionar um usuário à empresa
  addUserToCompany(
    userId: string,
    companyId: string,
    role: string,
  ): Promise<Employee>;
}
