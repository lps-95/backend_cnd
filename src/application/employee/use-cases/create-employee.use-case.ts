import { Employee, UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { ConflictException, Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CreateEmployeeUseCase {
  constructor(
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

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
    return this.employeeRepository.addUserToCompany(userId, companyId, role);
  }
}
