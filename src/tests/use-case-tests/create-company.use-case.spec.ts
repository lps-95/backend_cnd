import { CreateCompanyDTO } from '@/application/company/dtos/company.dto';
import { CreateCompanyUseCase } from '@/application/company/use-cases/create-company.use-case';
import { Company } from '@/domain/entities/company.entity';
import { InMemoryCompanyRepository } from '@/infrastructure/database/in-memory/in-memory-company.repository';
import { Test, TestingModule } from '@nestjs/testing';

describe('CreateCompanyUseCase', () => {
  let createCompanyUseCase: CreateCompanyUseCase;
  let companyRepository: InMemoryCompanyRepository;

  // Stub para EmployeeService, com o método addUserToCompany implementado
  const employeeServiceStub = {
    addUserToCompany: jest.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    companyRepository = new InMemoryCompanyRepository();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateCompanyUseCase,
        { provide: 'COMPANY_REPOSITORY', useValue: companyRepository },
        { provide: 'EMPLOYEE_REPOSITORY', useValue: employeeServiceStub },
      ],
    }).compile();

    createCompanyUseCase =
      module.get<CreateCompanyUseCase>(CreateCompanyUseCase);
  });

  it('deve criar uma empresa com sucesso', async () => {
    const input: CreateCompanyDTO = {
      name: 'Tech Corp',
      fantasyName: 'Tech Solutions',
      cnpj: '12345678000195',
      slug: 'tech-corp',
      address: {
        rua: 'Rua Exemplo',
        numero: '123',
        bairro: 'Centro',
        cidade: 'Cidade Exemplo',
        estado: 'EX',
        cep: '12345-678',
      },
    };

    const creatorUserId = 'user-123';
    const result = await createCompanyUseCase.execute(input, creatorUserId);
    expect(result).toBeInstanceOf(Company);
    expect(result.name).toEqual(input.name);
    expect(result.fantasyName).toEqual(input.fantasyName);
    expect(result.cnpj.value).toEqual(input.cnpj);
  });

  it('deve falhar ao criar empresa com CNPJ inválido', async () => {
    const input: CreateCompanyDTO = {
      name: 'Invalid Corp',
      fantasyName: 'Fake Solutions',
      cnpj: '123456789',
      slug: 'invalid-corp',
      address: {
        rua: 'Rua Exemplo',
        numero: '123',
        bairro: 'Centro',
        cidade: 'Cidade Exemplo',
        estado: 'EX',
        cep: '12345-678',
      },
    };

    const creatorUserId = 'user-123';
    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow('CNPJ inválido.');
  });

  it('deve falhar ao criar empresa duplicada', async () => {
    const input: CreateCompanyDTO = {
      name: 'Duplicate Corp',
      fantasyName: 'Duplicate Solutions',
      cnpj: '12.345.678/0001-95',
      slug: 'duplicate-corp',
      address: {
        rua: 'Rua Exemplo',
        numero: '123',
        bairro: 'Centro',
        cidade: 'Cidade Exemplo',
        estado: 'EX',
        cep: '12345-678',
      },
    };

    const creatorUserId = 'user-123';
    // Primeira criação: sucesso
    await createCompanyUseCase.execute(input, creatorUserId);
    // Segunda criação: a lógica de duplicidade deve lançar o erro
    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow('Empresa já cadastrada.');
  });

  it('deve falhar ao criar empresa sem nome', async () => {
    const input: CreateCompanyDTO = {
      name: '',
      fantasyName: 'No Name Solutions',
      cnpj: '12.345.678/0001-95',
      slug: 'no-name-corp',
      address: {
        rua: 'Rua Exemplo',
        numero: '123',
        bairro: 'Centro',
        cidade: 'Cidade Exemplo',
        estado: 'EX',
        cep: '12345-678',
      },
    };

    const creatorUserId = 'user-123';
    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow('Nome da empresa é obrigatório.');
  });

  it('deve falhar ao criar empresa sem nome fantasia', async () => {
    const input: CreateCompanyDTO = {
      name: 'Valid Corp',
      fantasyName: '',
      cnpj: '12.345.678/0001-95',
      slug: 'valid-corp',
      address: {
        rua: 'Rua Exemplo',
        numero: '123',
        bairro: 'Centro',
        cidade: 'Cidade Exemplo',
        estado: 'EX',
        cep: '12345-678',
      },
      
    };

    const creatorUserId = 'user-123';
    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow('Nome fantasia é obrigatório.');
  });
});
