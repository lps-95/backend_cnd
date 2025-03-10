// tests/scraping/certificateScraper.spec.ts

import { CertificateScraper } from '@/infrastructure/scraping/configs/certificateScraper';
import puppeteer from 'puppeteer';

jest.mock('puppeteer', () => ({
  launch: jest.fn(),
}));

describe('CertificateScraper', () => {
  let scraper: CertificateScraper;
  let browserMock: any;
  let pageMock: any;

  beforeEach(() => {
    const config = {
      url: 'https://example.com/certificates',
      selectors: {
        tableRows: '.certificates-table tbody tr',
        certificateNumber: 'td:nth-child(1)',
        issuedDate: 'td:nth-child(2)',
        validUntil: 'td:nth-child(3)',
      },
    };
    scraper = new CertificateScraper(config);

    pageMock = {
      goto: jest.fn(),
      evaluate: jest.fn().mockResolvedValue([
        {
          certificateNumber: '001',
          issuedDate: '2020-01-01',
          validUntil: '2025-01-01',
        },
      ]),
    };

    browserMock = {
      newPage: jest.fn().mockResolvedValue(pageMock),
      close: jest.fn(),
    };

    (puppeteer.launch as jest.Mock).mockResolvedValue(browserMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve extrair certidões com sucesso', async () => {
    const certificates = await scraper.scrapeCertificates();
    expect(certificates).toEqual([
      {
        certificateNumber: '001',
        issuedDate: '2020-01-01',
        validUntil: '2025-01-01',
      },
    ]);
    expect(puppeteer.launch).toHaveBeenCalled();
    expect(browserMock.newPage).toHaveBeenCalled();
    expect(pageMock.goto).toHaveBeenCalled();
    expect(pageMock.evaluate).toHaveBeenCalled();
    expect(browserMock.close).toHaveBeenCalled();
  });

  // Adicione mais testes conforme necessário...
});
