// src/application/use-cases/employee/validate-user-registration.use-case.ts
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ValidateUserRegistrationUseCase {
  constructor(
    @Inject('EMPLOYEE_REPOSITORY')
    private readonly employeeRepository: IEmployeeRepository,
  ) {}

  async execute(userId: string, companyId: string): Promise<boolean> {
    const employee = await this.employeeRepository.findByUserAndCompany(
      userId,
      companyId,
    );
    if (!employee) {
      throw new NotFoundException('Usuário não está cadastrado na empresa.');
    }
    return true;
  }
}

