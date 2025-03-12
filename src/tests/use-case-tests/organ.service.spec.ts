/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// src/tests/use-case-tests/organ.service.spec.ts
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { OrganService } from '@/infrastructure/services/organ.service';
import { RedisService } from '@/infrastructure/services/redis.service';
import { Test, TestingModule } from '@nestjs/testing';

// Define uma interface mínima para os métodos que usaremos do delegate de órgão.
interface MinimalOrganDelegate {
  findMany: jest.Mock;
}

// Crie um fake para o prisma.organ com os métodos necessários.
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

// Em vez de extender Partial<PrismaService>, criamos um tipo com apenas os métodos que usaremos.
type FakePrismaService = {
  organ: MinimalOrganDelegate;
  onModuleInit: () => Promise<void>;
  onModuleDestroy: () => Promise<void>;
};

// Criamos o fake completo para o PrismaService
const fakePrisma: FakePrismaService = {
  organ: fakeOrganDelegate,
  onModuleInit: async () => {},
  onModuleDestroy: async () => {},
};

// Fake simples para o RedisService com os métodos necessários
const fakeRedisService: Partial<RedisService> = {
  get: jest.fn().mockResolvedValue(null), // Simula cache vazio
  set: jest.fn().mockResolvedValue(undefined),
};

describe('OrganService', () => {
  let organService: OrganService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        OrganService,
        { provide: PrismaService, useValue: fakePrisma },
        { provide: RedisService, useValue: fakeRedisService },
      ],
    }).compile();

    organService = module.get<OrganService>(OrganService);
  });

  it('deve buscar órgãos filtrando pelo nome', async () => {
    const results = await organService.search({ name: 'Fin' });
    expect(fakePrisma.organ.findMany).toHaveBeenCalled();
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toContain('Fin');
  });
});
