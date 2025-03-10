// src/tests/use-case-tests/create-employee.use-case.spec.ts
import { CreateEmployeeUseCase } from '@/application/employee/use-cases/create-employee.use-case';
import { UserRole } from '@/domain/entities/employee.entity';
import { InMemoryEmployeeRepository } from '@/infrastructure/database/in-memory/in-memory-employee.repository';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

describe('CreateEmployeeUseCase', () => {
  let createEmployeeUseCase: CreateEmployeeUseCase;
  let employeeRepository: InMemoryEmployeeRepository;

  beforeEach(async () => {
    employeeRepository = new InMemoryEmployeeRepository();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateEmployeeUseCase,
        { provide: 'EMPLOYEE_REPOSITORY', useValue: employeeRepository },
      ],
    }).compile();

    createEmployeeUseCase = module.get<CreateEmployeeUseCase>(
      CreateEmployeeUseCase,
    );
  });

  it('deve associar um usuário à empresa com o papel ADMIN se for o criador', async () => {
    const userId = 'user-123';
    const companyId = 'company-123';
    // Suponha que o use case cria um employee com o papel passado
    const employee = await createEmployeeUseCase.execute(
      userId,
      companyId,
      UserRole.ADMIN,
    );
    expect(employee).toHaveProperty('id');
    expect(employee.userId).toEqual(userId);
    expect(employee.companyId).toEqual(companyId);
    expect(employee.role).toEqual(UserRole.ADMIN);
  });

  it('deve lançar conflito se o usuário já estiver associado à empresa', async () => {
    const userId = 'user-123';
    const companyId = 'company-123';
    await createEmployeeUseCase.execute(userId, companyId, UserRole.EMPLOYEE);
    await expect(
      createEmployeeUseCase.execute(userId, companyId, UserRole.EMPLOYEE),
    ).rejects.toThrow(ConflictException);
  });
});
