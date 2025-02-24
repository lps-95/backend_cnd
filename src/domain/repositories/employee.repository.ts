import type { Employee, UserRole } from '../entities/employee.entity';

export interface IEmployeeRepository {
  add(employee: Employee): Promise<Employee>;
  addUserToCompany(
    userId: string,
    companyId: string,
    role: UserRole,
  ): Promise<Employee>;
  update(employeeId: string, data: Partial<Employee>): Promise<Employee>;
  delete(employeeId: string): Promise<Employee>;
  findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<Employee | null>;
  findByCompany(companyId: string): Promise<Employee[]>;
  findByUserId(userId: string): Promise<Employee[]>;
}
