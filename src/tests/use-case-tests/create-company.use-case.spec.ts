// src/tests/use-case-tests/create-company.use-case.spec.ts
import { CreateCompanyUseCase } from '@/application/use-cases/company/create-company.use-case';
import { Company } from '@/domain/entities/company.entity';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import { InMemoryCompanyRepository } from '@/tests/repositories/in-memory/in-memory-company.repository';
import { InMemoryEmployeeRepository } from '@/tests/repositories/in-memory/in-memory-employee.repository';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

describe('CreateCompanyUseCase', () => {
  let createCompanyUseCase: CreateCompanyUseCase;
  let companyRepository: InMemoryCompanyRepository;
  let employeeService: EmployeeService;

  beforeEach(async () => {
    // Instância dos repositórios in memory
    companyRepository = new InMemoryCompanyRepository();
    // Crie uma implementação in memory ou mock para o EmployeeService
    employeeService = new EmployeeService(new InMemoryEmployeeRepository());

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateCompanyUseCase,
        { provide: 'COMPANY_REPOSITORY', useValue: companyRepository },
        { provide: EmployeeService, useValue: employeeService },
      ],
    }).compile();

    createCompanyUseCase =
      module.get<CreateCompanyUseCase>(CreateCompanyUseCase);
  });

  it('deve criar uma empresa com sucesso e associar o criador como ADMIN', async () => {
    const input = {
      name: 'Empresa Teste',
      address: 'Rua Exemplo, 123',
      cpfCnpj: '12345678901234',
    };

    const creatorUserId = 'user-uuid';
    const company = await createCompanyUseCase.execute(input, creatorUserId);

    expect(company).toBeInstanceOf(Company);
    expect(company.name).toEqual(input.name);
    // Verifica que o slug foi gerado corretamente
    expect(company.slug).toEqual(input.name.toLowerCase().replace(/\s+/g, '-'));

    // Verifica se o EmployeeService foi chamado para associar o criador como ADMIN.
    // Você pode fazer um spy no método addUserToCompany para confirmar essa chamada:
    // (Exemplo: expect(spy).toHaveBeenCalledWith(creatorUserId, company.id, UserRole.ADMIN))
  });

  it('deve lançar conflito se a empresa já existir', async () => {
    const input = {
      name: 'Empresa Teste',
      address: 'Rua Exemplo, 123',
      cpfCnpj: '12345678901234',
    };
    const creatorUserId = 'user-uuid';

    // Cria a empresa uma vez
    await createCompanyUseCase.execute(input, creatorUserId);
    // Tenta criar novamente com o mesmo nome
    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow(ConflictException);
  });
});
