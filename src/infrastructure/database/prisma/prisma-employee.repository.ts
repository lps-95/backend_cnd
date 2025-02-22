// src/infrastructure/database/prisma/prisma-employee.repository.ts
import { Employee, UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

function convertUserRole(role: string): UserRole {
  // Converte a string para o enum do domínio. Se os valores forem idênticos, basta fazer o cast.
  return role as unknown as UserRole;
}

@Injectable()
export class PrismaEmployeeRepository implements IEmployeeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async add(employee: Employee): Promise<Employee> {
    const created = await this.prisma.employee.create({
      data: {
        user_id: employee.userId,
        company_id: employee.companyId,
        role: convertUserRole(employee.role),
        start_date: employee.startDate,
        end_date: employee.endDate,
      },
    });
    return Employee.create(
      created.user_id,
      created.company_id,
      convertUserRole(created.role),
      created.start_date,
      created.id,
      created.end_date,
    );
  }

  async addUserToCompany(
    userId: string,
    companyId: string,
    role: string,
  ): Promise<Employee> {
    // Aqui você pode usar a mesma lógica do método add, mas criando o Employee internamente
    const created = await this.prisma.employee.create({
      data: {
        user_id: userId,
        company_id: companyId,
        role: convertUserRole(role),
        start_date: new Date(),
        end_date: null,
      },
    });
    return Employee.create(
      created.user_id,
      created.company_id,
      convertUserRole(created.role),
      created.start_date,
      created.id,
      created.end_date,
    );
  }

  async update(employeeId: string, data: Partial<Employee>): Promise<Employee> {
    const updated = await this.prisma.employee.update({
      where: { id: employeeId },
      data: {
        role: data.role ? convertUserRole(data.role) : undefined,
        updated_at: new Date(),
        end_date: data.endDate,
      },
    });
    return Employee.create(
      updated.user_id,
      updated.company_id,
      convertUserRole(updated.role),
      updated.start_date,
      updated.id,
      updated.end_date,
    );
  }

  async delete(employeeId: string): Promise<Employee> {
    const removed = await this.prisma.employee.delete({
      where: { id: employeeId },
    });
    return Employee.create(
      removed.user_id,
      removed.company_id,
      convertUserRole(removed.role),
      removed.start_date,
      removed.id,
      removed.end_date,
    );
  }

  async findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<Employee | null> {
    const employee = await this.prisma.employee.findUnique({
      where: { user_id_company_id: { user_id: userId, company_id: companyId } },
    });
    if (!employee) return null;
    return Employee.create(
      employee.user_id,
      employee.company_id,
      convertUserRole(employee.role),
      employee.start_date,
      employee.id,
      employee.end_date,
    );
  }

  async findByCompany(companyId: string): Promise<Employee[]> {
    const employees = await this.prisma.employee.findMany({
      where: { company_id: companyId },
    });
    return employees.map((emp) =>
      Employee.create(
        emp.user_id,
        emp.company_id,
        convertUserRole(emp.role),
        emp.start_date,
        emp.id,
        emp.end_date,
      ),
    );
  }

  async findByUserId(userId: string): Promise<Employee[]> {
    const employees = await this.prisma.employee.findMany({
      where: { user_id: userId },
    });
    return employees.map((emp) =>
      Employee.create(
        emp.user_id,
        emp.company_id,
        convertUserRole(emp.role),
        emp.start_date,
        emp.id,
        emp.end_date,
      ),
    );
  }
}
