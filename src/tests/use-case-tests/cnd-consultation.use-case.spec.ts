// src/tests/use-case-tests/cnd-consultation.use-case.spec.ts
import { CndConsultationEntity } from '@/domain/entities/cnd-consultation.entity';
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

    const consultation = await cndService.enqueueConsultation(
      companyId,
      organId,
    );
    expect(consultation).toBeInstanceOf(CndConsultationEntity);
    expect(consultation.companyId).toEqual(companyId);
    expect(consultation.organId).toEqual(organId);
    expect(consultation.status).toEqual('PENDING');
  });

  it('deve retornar o histórico paginado de consultas', async () => {
    // Cria 25 consultas (pageSize é 20, por exemplo)
    for (let i = 0; i < 25; i++) {
      await inMemoryRepository.create({
        companyId: 'company-123',
        organId: 'organ-123',
        status: 'COMPLETED',
      });
    }

    const historyPage2 = await cndService.getConsultationHistory(2);
    // Espera que na página 2 restem 5 consultas (25 - 20 = 5)
    expect(historyPage2.length).toEqual(5);
  });

  it('deve gerar um PDF (exemplo com Buffer) se a consulta existir', async () => {
    // Cria uma consulta
    const consultation = await inMemoryRepository.create({
      companyId: 'company-123',
      organId: 'organ-123',
      status: 'COMPLETED',
    });

    const pdfBuffer = await cndService.generatePdf(consultation.id);
    expect(pdfBuffer).toBeInstanceOf(Buffer);
  });
});
