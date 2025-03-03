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
      name: 'Tech Corp',
      fantasyName: 'Tech Solutions',
      cnpj: '12.345.678/0001-95',
      address: 'Rua Exemplo, 123', // Adicionando o endereço
    };

    const creatorUserId = 'user-123'; // ID do criador da empresa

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
      address: 'Rua Sem Nome, 456', // Adicionando o endereço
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
      address: 'Av. Principal, 789', // Adicionando o endereço
    };

    const creatorUserId = 'user-123';

    await createCompanyUseCase.execute(input, creatorUserId);
    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow('Empresa já cadastrada.');
  });

  it('deve falhar ao criar empresa sem nome', async () => {
    const input: CreateCompanyDTO = {
      name: '',
      fantasyName: 'No Name Solutions',
      cnpj: '12.345.678/0001-95',
      address: 'Rua Qualquer, 987', // Adicionando o endereço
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
      address: 'Av. Central, 654', // Adicionando o endereço
    };

    const creatorUserId = 'user-123';

    await expect(
      createCompanyUseCase.execute(input, creatorUserId),
    ).rejects.toThrow('Nome fantasia é obrigatório.');
  });
});
