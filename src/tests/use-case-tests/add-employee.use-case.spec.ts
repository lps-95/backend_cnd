import { AddEmployeeUseCase } from '@/application/employee/use-cases/add-employee.use-case';
import { UserRole } from '@/domain/entities/employee.entity';
import { CaslAbilityFactory } from '@/infrastructure/casl/casl-ability.factory';
import { InMemoryEmployeeRepository } from '@/infrastructure/database/in-memory/in-memory-employee.repository';
import { Test, TestingModule } from '@nestjs/testing';

describe('AddEmployeeUseCase', () => {
  let addEmployeeUseCase: AddEmployeeUseCase;
  let employeeRepository: InMemoryEmployeeRepository;

  const caslAbilityFactoryStub = {
    createForUser: jest.fn().mockReturnValue({
      can: (action: string, subject: string) =>
        action === 'manage' && subject === 'Employee',
    }),
  };

  beforeEach(async () => {
    employeeRepository = new InMemoryEmployeeRepository();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddEmployeeUseCase,
        { provide: 'EMPLOYEE_REPOSITORY', useValue: employeeRepository },
        { provide: CaslAbilityFactory, useValue: caslAbilityFactoryStub },
      ],
    }).compile();

    addEmployeeUseCase = module.get<AddEmployeeUseCase>(AddEmployeeUseCase);
  });

  it('deve adicionar um empregado com sucesso', async () => {
    const result = await addEmployeeUseCase.execute(
      'admin-user',
      'company-1',
      'new-user',
      UserRole.EMPLOYEE,
      UserRole.ADMIN, // <-- valor para currentUserRole
    );
    expect(result).toBeTruthy();
  });
});
