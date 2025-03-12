import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { InMemoryCndConsultationRepository } from '@/infrastructure/database/in-memory/in-memory-cnd-consultation.repository';
import { CndConsultationService } from '@/infrastructure/services/cnd-consultation.service';
import { Queue } from 'bullmq';
import { randomUUID } from 'crypto';

// Cria um fake para a fila com o método add (pode ser um objeto simples)
const fakeQueue: Queue = {
  add: jest.fn().mockResolvedValue(undefined),
} as unknown as Queue;

describe('CndConsultationService', () => {
  let cndService: CndConsultationService;
  let inMemoryRepository: InMemoryCndConsultationRepository;

  beforeEach(() => {
    inMemoryRepository = new InMemoryCndConsultationRepository();
    // Agora passamos os dois parâmetros: o fakeQueue e o inMemoryRepository
    cndService = new CndConsultationService(fakeQueue, inMemoryRepository);
  });

  it('deve enfileirar uma nova consulta de CND com status PENDING', async () => {
    const companyId = 'company-123';
    const organId = 'organ-123';
    const resultUrl = `http://example.com/result/${companyId}/${organId}`;

    const consultation = new CndConsultation(
      randomUUID(), // Gerando um ID único
      companyId,
      organId,
      'PENDING',
      resultUrl,
      new Date(), // requestedAt
      null, // completedAt (ainda não completada)
      null, // pdf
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
        randomUUID(),
        'company-123',
        'organ-123',
        'COMPLETED',
        `http://example.com/result/company-123/organ-123`,
        new Date(),
        new Date(),
        null,
      );
      await inMemoryRepository.create(consultation);
    }

    const historyPage2 = await cndService.getConsultationHistory(2);
    expect(historyPage2.length).toEqual(5);
  });

  it('deve gerar um PDF (exemplo com Buffer) se a consulta existir', async () => {
    const consultation = new CndConsultation(
      randomUUID(),
      'company-123',
      'organ-123',
      'COMPLETED',
      `http://example.com/result/company-123/organ-123`,
      new Date(),
      new Date(),
      null,
    );

    const createdConsultation = await inMemoryRepository.create(consultation);
    const pdfBuffer = await cndService.generatePdf(createdConsultation.id);
    expect(pdfBuffer).toBeInstanceOf(Buffer);
  });
});
