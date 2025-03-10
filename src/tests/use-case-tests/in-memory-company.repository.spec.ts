// src/tests/repositories/in-memory/in-memory-company.repository.spec.ts
import { CreateCompanyDTO } from '@/application/company/dtos/company.dto';
import { InMemoryCompanyRepository } from '@/infrastructure/database/in-memory/in-memory-company.repository';

describe('InMemoryCompanyRepository', () => {
  let repository: InMemoryCompanyRepository;

  beforeEach(() => {
    repository = new InMemoryCompanyRepository();
  });

  it('should create and retrieve a company', async () => {
    const input: CreateCompanyDTO = {
      name: 'Test Company',
      fantasyName: '',
      address: 'Test Address',
      cnpj: '12.345.678/0001-95',
    };
    const company = await repository.create(input);
    expect(company).toBeDefined();
    expect(company.name).toEqual(input.name);

    // Test findById
    const found = await repository.findById(company.id);
    expect(found).toBeDefined();
    expect(found?.id).toEqual(company.id);
  });
});
