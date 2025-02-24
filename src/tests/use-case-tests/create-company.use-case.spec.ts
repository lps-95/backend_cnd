// src/tests/use-case-tests/create-company.use-case.spec.ts
import { CreateCompanyDTO } from '@/application/dtos/company.dto';
import { CreateCompanyUseCase } from '@/application/use-cases/company/create-company.use-case';
import { Company } from '@/domain/entities/company.entity';
import { InMemoryCompanyRepository } from '@/tests/repositories/in-memory/in-memory-company.repository';
import { Test, TestingModule } from '@nestjs/testing';

describe('CreateCompanyUseCase', () => {
  let createCompanyUseCase: CreateCompanyUseCase;
  let companyRepository: InMemoryCompanyRepository;

  beforeEach(async () => {
    companyRepository = new InMemoryCompanyRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateCompanyUseCase,
        { provide: 'COMPANY_REPOSITORY', useValue: companyRepository },
      ],
    }).compile();

    createCompanyUseCase =
      module.get<CreateCompanyUseCase>(CreateCompanyUseCase);
  });

  it('deve criar uma empresa com sucesso', async () => {
    const input: CreateCompanyDTO = {
      name: 'Empresa Teste',
      address: 'Rua Exemplo, 123',
      cpfCnpj: '12345678901234', // Adicione um CPF/CNPJ fictício
    };

    const company = await createCompanyUseCase.execute(input);
    expect(company).toBeInstanceOf(Company);
    expect(company.name).toEqual(input.name);
    expect(company.address).toEqual(input.address);
    // Verifique que o slug foi gerado
    expect(company.slug).toEqual(input.name.toLowerCase().replace(/\s+/g, '-'));
  });
});
