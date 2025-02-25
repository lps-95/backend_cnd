// src/tests/use-case-tests/organ.service.spec.ts
import { OrganService } from '@/infrastructure/services/organ.service';
import { Test, TestingModule } from '@nestjs/testing';

describe('OrganService', () => {
  let organService: OrganService;
  let fakePrisma: { organ: { findMany: jest.Mock } };

  beforeEach(async () => {
    // Setup a fake Prisma service with a stub for organ.findMany.
    fakePrisma = {
      organ: {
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
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganService,
        { provide: 'PRISMA_SERVICE', useValue: fakePrisma },
      ],
    }).compile();

    // Retrieve the service from the testing module.
    organService = module.get<OrganService>(OrganService);
  });

  it('deve buscar órgãos filtrando pelo nome', async () => {
    const results = await organService.search({ name: 'Fin' });
    expect(fakePrisma.organ.findMany).toHaveBeenCalled();
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toContain('Fin');
  });
});
