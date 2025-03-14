import { CertificateScraper } from '@/infrastructure/scraping/configs/certificateScraper';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import puppeteer from 'puppeteer';

jest.mock('puppeteer', () => ({
  launch: jest.fn(),
}));

describe('CertificateScraper', () => {
  let scraper: CertificateScraper;
  let prismaMock: PrismaService;
  let browserMock: any;
  let pageMock: any;

  beforeEach(() => {
    // Cria um mock básico para o PrismaService (adapte conforme necessário)
    prismaMock = {} as PrismaService;

    // Instancia o scraper passando o mock do PrismaService
    scraper = new CertificateScraper(prismaMock);

    pageMock = {
      goto: jest.fn().mockResolvedValue(undefined),
      $$eval: jest.fn().mockResolvedValue([
        {
          certificateNumber: '001',
          issuedDate: '2020-01-01',
          validUntil: '2025-01-01',
        },
      ]),
      screenshot: jest.fn().mockResolvedValue(undefined),
      close: jest.fn().mockResolvedValue(undefined),
    };

    browserMock = {
      newPage: jest.fn().mockResolvedValue(pageMock),
      close: jest.fn().mockResolvedValue(undefined),
    };

    (puppeteer.launch as jest.Mock).mockResolvedValue(browserMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve extrair certidões com sucesso', async () => {
    // Note que chamamos o método scrapeCertificate (singular)
    const certificatePath = await scraper.scrapeCertificate('https://example.com/certificates');
    expect(certificatePath).toBeDefined();
    expect(puppeteer.launch).toHaveBeenCalled();
    expect(browserMock.newPage).toHaveBeenCalled();
    expect(pageMock.goto).toHaveBeenCalled();
    expect(pageMock.$$eval).toHaveBeenCalled();
    expect(browserMock.close).toHaveBeenCalled();
  });

  // Adicione mais testes conforme necessário...
});
