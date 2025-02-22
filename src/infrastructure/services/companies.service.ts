import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';

@Injectable()
export class CompaniesService {
  constructor(private readonly employeeRepository: PrismaEmployeeRepository) {}

  async addEmployeeToCompany(userId: string, companyId: string) {
    await this.employeeRepository.addUserToCompany(
      userId,
      companyId,
      UserRole.EMPLOYEE,
    );
  }
}
