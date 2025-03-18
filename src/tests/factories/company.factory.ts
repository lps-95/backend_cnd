import { Company } from '@/domain/entities/company.entity';
import { faker } from '@faker-js/faker';

export class CompanyFactory {
  /**
   * Cria uma empresa com dados padrão.
   */
  static createCompany(): Company {
    return Company.create({
      id: faker.string.uuid(),
      name: faker.company.name(),
      fantasyName: faker.company.name(),
      cnpj: faker.helpers.replaceSymbols('##.###.###/####-##'),
      address: {
        rua: faker.location.street(),
        numero: faker.string.numeric(3),
        bairro: faker.location.city(),
        cidade: faker.location.city(),
        estado: faker.location.state(),
        cep: faker.helpers.replaceSymbols('#####-###'),
      }, // Agora address é um objeto válido!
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
      name: overrides?.name || faker.company.name(),
      fantasyName: overrides?.fantasyName || faker.company.name(),
      cnpj:
        overrides?.cnpj || faker.helpers.replaceSymbols('##.###.###/####-##'),
      address: overrides?.address || {
        rua: faker.location.street(),
        numero: faker.string.numeric(3),
        bairro: faker.location.city(),
        cidade: faker.location.city(),
        estado: faker.location.state(),
        cep: faker.helpers.replaceSymbols('#####-###'),
      }, // Agora address sempre será um objeto válido!
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: overrides?.deletedAt ?? null,
    });
  }
}
