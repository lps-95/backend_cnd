import { PdfGeneratorService } from '@/infrastructure/services/pdf-generator.service';

describe('PdfGeneratorService', () => {
  let pdfService: PdfGeneratorService;

  beforeAll(async () => {
    pdfService = new PdfGeneratorService();
    await pdfService.init();
  });

  afterAll(async () => {
    await pdfService.close();
  });

  it('deve gerar um PDF a partir de uma URL', async () => {
    const url =
      'https://consulta-crf.caixa.gov.br/consultacrf/pages/consultaEmpregador.jsf';
    const pdfData = await pdfService.generatePdf(url);
    expect(Buffer.isBuffer(pdfData)).toBe(true);
  });
});

