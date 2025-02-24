// src/tests/repositories/in-memory/in-memory-employee.repository.ts
import { Employee, UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';

export class InMemoryEmployeeRepository implements IEmployeeRepository {
  private employees: Employee[] = [];
  add(employee: Employee): Promise<Employee> {
    this.employees.push(employee);
    return Promise.resolve(employee);
  }

  async addUserToCompany(
    userId: string,
    companyId: string,
    role: UserRole,
  ): Promise<Employee> {
    const employee = Employee.create(
      userId,
      companyId,
      role as unknown as UserRole,
      new Date(),
      undefined,
      null,
    );
    this.employees.push(employee);
    return Promise.resolve(employee);
  }

  update(employeeId: string, data: Partial<Employee>): Promise<Employee> {
    const index = this.employees.findIndex((emp) => emp.id === employeeId);
    if (index === -1) {
      return Promise.reject(new Error('Funcionário não encontrado'));
    }
    const employee = this.employees[index];
    const updatedEmployee = Employee.create(
      data.userId ?? employee.userId,
      data.companyId ?? employee.companyId,
      data.role ? (data.role as unknown as UserRole) : employee.role,
      employee.startDate,
      employee.id,
      data.endDate ?? employee.endDate,
    );
    this.employees[index] = updatedEmployee;
    return Promise.resolve(updatedEmployee);
  }

  delete(employeeId: string): Promise<Employee> {
    const index = this.employees.findIndex((emp) => emp.id === employeeId);
    if (index === -1) {
      return Promise.reject(new Error('Funcionário não encontrado'));
    }
    const removedEmployee = this.employees.splice(index, 1)[0];
    return Promise.resolve(removedEmployee);
  }

  findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<Employee | null> {
    const employee = this.employees.find(
      (emp) => emp.userId === userId && emp.companyId === companyId,
    );
    return Promise.resolve(employee || null);
  }

  findByCompany(companyId: string): Promise<Employee[]> {
    const results = this.employees.filter((emp) => emp.companyId === companyId);
    return Promise.resolve(results);
  }

  findByUserId(userId: string): Promise<Employee[]> {
    const results = this.employees.filter((emp) => emp.userId === userId);
    return Promise.resolve(results);
  }
}
