import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { InMemoryCndConsultationRepository } from '@/tests/repositories/in-memory/in-memory-cnd-consultation.repository';

describe('CndConsultationService', () => {
  let cndService: CndConsultationService;
  let inMemoryRepository: InMemoryCndConsultationRepository;

  beforeEach(() => {
    inMemoryRepository = new InMemoryCndConsultationRepository();
    cndService = new CndConsultationService(inMemoryRepository);
  });

  it('deve enfileirar uma nova consulta de CND com status PENDING', async () => {
    const companyId = 'company-123';
    const organId = 'organ-123';

    // Aqui, além do status "PENDING", precisamos de "resultUrl" e "requestedAt"
    const resultUrl = `http://example.com/result/${companyId}/${organId}`; // URL fictícia de exemplo
    const consultation = new CndConsultation(
      'random-uuid', // Gerando um ID fictício (normalmente seria randomUUID())
      companyId,
      organId,
      'PENDING',
      resultUrl,
      new Date(), // requestedAt
      null, // completedAt (ainda não completada)
    );

    await inMemoryRepository.create(consultation);

    expect(consultation).toBeInstanceOf(CndConsultation);
    expect(consultation.companyId).toEqual(companyId);
    expect(consultation.organId).toEqual(organId);
    expect(consultation.status).toEqual('PENDING');
    expect(consultation.resultUrl).toEqual(resultUrl);
  });

  it('deve retornar o histórico paginado de consultas', async () => {
    // Cria 25 consultas (pageSize é 20, por exemplo)
    for (let i = 0; i < 25; i++) {
      const consultation = new CndConsultation(
        'random-uuid', // Gerando um ID fictício
        'company-123',
        'organ-123',
        'COMPLETED',
        `http://example.com/result/company-123/organ-123`, // URL fictícia
        new Date(), // requestedAt
        new Date(), // completedAt
      );
      await inMemoryRepository.create(consultation);
    }

    const historyPage2 = await cndService.getConsultationHistory(2);
    // Espera que na página 2 restem 5 consultas (25 - 20 = 5)
    expect(historyPage2.length).toEqual(5);
  });

  it('deve gerar um PDF (exemplo com Buffer) se a consulta existir', async () => {
    // Cria uma consulta
    const consultation = new CndConsultation(
      'random-uuid', // Gerando um ID fictício
      'company-123',
      'organ-123',
      'COMPLETED',
      `http://example.com/result/company-123/organ-123`, // URL fictícia
      new Date(), // requestedAt
      new Date(), // completedAt
    );

    const createdConsultation = await inMemoryRepository.create(consultation);

    const pdfBuffer = await cndService.generatePdf(createdConsultation.id);
    expect(pdfBuffer).toBeInstanceOf(Buffer);
  });
});
