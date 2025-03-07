/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// src/tests/use-case-tests/organ.service.spec.ts
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { OrganService } from '@/infrastructure/services/organ.service';
import { Test, TestingModule } from '@nestjs/testing';

// Definimos uma interfaces mínima para os métodos que usaremos do delegate de órgão.
interface MinimalOrganDelegate {
  findMany: jest.Mock;
}

// Criamos um fake para o prisma.organ com os métodos necessários.
const fakeOrganDelegate: MinimalOrganDelegate = {
  findMany: jest.fn().mockResolvedValue([
    {
      id: 'organ-1',
      name: 'Financeiro',
      url: 'https://financeiro.example.com',
      integrationType: 'API',
      created_at: new Date(),
      updated_at: new Date(),
      CndConsultation: [],
    },
    {
      id: 'organ-2',
      name: 'Contábil',
      url: 'https://contabil.example.com',
      integrationType: 'SCRAPING',
      created_at: new Date(),
      updated_at: new Date(),
      CndConsultation: [],
    },
  ]),
};

describe('OrganService', () => {
  let organService: OrganService;
  let fakePrisma: Partial<PrismaService>;

  beforeEach(async () => {
    // Forçamos o cast para "any" para satisfazer a tipagem completa do Prisma.

    fakePrisma = {
      organ: fakeOrganDelegate as any,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganService,
        { provide: PrismaService, useValue: fakePrisma },
      ],
    }).compile();

    organService = module.get<OrganService>(OrganService);
  });

  it('deve buscar órgãos filtrando pelo nome', async () => {
    const results = await organService.search({ name: 'Fin' });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect((fakePrisma.organ as any).findMany).toHaveBeenCalled();
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toContain('Fin');
  });
});
