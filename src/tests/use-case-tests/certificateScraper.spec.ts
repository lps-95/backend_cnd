import { PrismaService } from '@/infrastructure/database/prisma.service';

import { Test, TestingModule } from '@nestjs/testing';

import { ScraperFactory } from '@/infrastructure/scraping/scraper.factory';
import { GenericScraper } from '@/infrastructure/scraping/scrapers/generic.scraper';

describe('CertificateScraper', () => {
  let scraper: GenericScraper;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScraperFactory,
        {
          provide: PrismaService,
          useValue: {
            // Mockando métodos do Prisma caso precise
            certificate: {
              findMany: jest.fn().mockResolvedValue([]),
            },
          },
        },
      ],
    }).compile();

    prisma = module.get<PrismaService>(PrismaService);
    scraper = new GenericScraper({
      url: 'https://example.com',
      selectors: {
        tableRows: 'tr',
        certificateNumber: 'td:nth-child(1)',
        issuedDate: 'td:nth-child(2)',
        validUntil: 'td:nth-child(3)',
      },
    });
  });

  it('deve instanciar corretamente', () => {
    expect(scraper).toBeDefined();
  });
});
