// src/tests/repositories/in-memory/in-memory-company.repository.spec.ts
import { CreateCompanyDTO } from '@/application/dtos/company.dto';
import { InMemoryCompanyRepository } from '@/tests/repositories/in-memory/in-memory-company.repository';

describe('InMemoryCompanyRepository', () => {
  let repo: InMemoryCompanyRepository;

  beforeEach(() => {
    repo = new InMemoryCompanyRepository();
  });

  it('deve criar e recuperar uma empresa', async () => {
    const input: CreateCompanyDTO = {
      name: 'Empresa Teste',
      address: 'Endereço Teste',
      cpfCnpj: '12345678901234',
    };
    const company = await repo.create(input);
    expect(company).toBeDefined();
    expect(company.name).toEqual(input.name);
    // Teste o findById
    const found = await repo.findById(company.id);
    expect(found).toBeDefined();
    expect(found?.id).toEqual(company.id);
  });
});
