import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { InMemoryCndConsultationRepository } from '@/infrastructure/database/in-memory/in-memory-cnd-consultation.repository';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { randomUUID } from 'crypto'; // Para gerar UUID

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

    // URL fictícia de exemplo
    const resultUrl = `http://example.com/result/${companyId}/${organId}`;

    const consultation = new CndConsultation(
      randomUUID(), // Gerando um ID único
      companyId,
      organId,
      'PENDING',
      resultUrl,
      new Date(), // requestedAt
      null, // completedAt (ainda não completada)
      null, // Passando null para pdf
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
        randomUUID(), // Gerando um ID único
        'company-123',
        'organ-123',
        'COMPLETED',
        `http://example.com/result/company-123/organ-123`, // URL fictícia
        new Date(), // requestedAt
        new Date(), // completedAt
        null, // Passando null para pdf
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
      randomUUID(), // Gerando um ID único
      'company-123',
      'organ-123',
      'COMPLETED',
      `http://example.com/result/company-123/organ-123`, // URL fictícia
      new Date(), // requestedAt
      new Date(), // completedAt
      null, // Passando null para pdf
    );

    const createdConsultation = await inMemoryRepository.create(consultation);

    const pdfBuffer = await cndService.generatePdf(createdConsultation.id);
    expect(pdfBuffer).toBeInstanceOf(Buffer); // Espera que o retorno seja do tipo Buffer
  });
});
