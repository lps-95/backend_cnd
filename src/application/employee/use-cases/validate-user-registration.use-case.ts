// src/application/use-cases/employee/validate-user-registration.use-case.ts
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ValidateUserRegistrationUseCase {
  constructor(private readonly employeeRepository: PrismaEmployeeRepository) {}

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
