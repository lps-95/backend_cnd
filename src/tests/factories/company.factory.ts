import { Company } from '@/domain/entities/company.entity';
import { faker } from '@faker-js/faker';

export class CompanyFactory {
  /**
   * Cria uma empresa com dados padrão.
   */
  static createCompany(): Company {
    return Company.create({
      id: faker.string.uuid(),
      name: faker.company.name(), // Alterado
      fantasyName: faker.company.name(), // Alterado
      cnpj: faker.helpers.replaceSymbols('##.###.###/####-##'),
      address: faker.location.streetAddress(),
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });
  }

  /**
   * Cria uma empresa, permitindo sobrescrever alguns valores.
   */
  static createCompanyWithOverrides(overrides?: Partial<Company>): Company {
    return Company.create({
      id: faker.string.uuid(),
      name: overrides?.name || faker.company.name(), // Alterado
      fantasyName: overrides?.fantasyName || faker.company.name(), // Alterado
      cnpj:
        overrides?.cnpj || faker.helpers.replaceSymbols('##.###.###/####-##'),
      address: overrides?.address || faker.location.streetAddress(),
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: overrides?.deletedAt ?? null,
    });
  }
}
