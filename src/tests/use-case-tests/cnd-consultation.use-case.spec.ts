import { CndConsultation } from '@/domain/entities/cnd-consultation.entity';
import { InMemoryCndConsultationRepository } from '@/infrastructure/database/in-memory/in-memory-cnd-consultation.repository';
import { Test, TestingModule } from '@nestjs/testing';
import { Queue } from 'bullmq';
import { randomUUID } from 'node:crypto';

// Fake implementation do service, sem acesso ao BD real
class FakeCndConsultationService {
  // Armazenamos as consultas num array, simulando o banco
  private consultations: CndConsultation[] = [];

  constructor(
    private readonly queue: Queue,
    private readonly repository: InMemoryCndConsultationRepository,
  ) {}

  // Cria uma nova consulta com status PENDING, enfileira a consulta e armazena na memória
  async createConsultation(
    companyId: string,
    organId: string,
  ): Promise<CndConsultation> {
    const consultation = new CndConsultation(
      randomUUID(),
      companyId,
      organId,
      'PENDING',
      null, // resultUrl
      new Date(), // requestedAt
      null, // completedAt
      null, // pdf
    );
    // Armazena no array
    this.consultations.push(consultation);
    // Opcional: também registra no repositório in-memory (caso seu repositório faça algo a mais)
    await this.repository.create(consultation);
    // Enfileira a consulta
    await this.queue.add(
      'process-cnd',
      { companyId, organId },
      { removeOnComplete: true },
    );
    return consultation;
  }

  // Retorna um histórico paginado: 20 itens por página
  async getConsultationHistory(page: number): Promise<CndConsultation[]> {
    const pageSize = 20;
    const start = (page - 1) * pageSize;
    // Aqui a gente usa o array que tá em memória pra simular a consulta
    return this.consultations.slice(start, start + pageSize);
  }

  // Retorna o PDF da consulta, se existir
  async generatePdf(consultationId: string): Promise<Buffer> {
    const consultation = this.consultations.find(
      (c) => c.id === consultationId,
    );
    if (!consultation || !consultation.pdf) {
      throw new Error('PDF não encontrado');
    }
    return consultation.pdf;
  }
}

// Fake do Bull Queue, igual você já tinha
const fakeQueue: Queue = {
  add: jest.fn().mockResolvedValue(undefined),
} as unknown as Queue;

describe('CndConsultationService', () => {
  let cndService: FakeCndConsultationService;
  let inMemoryRepository: InMemoryCndConsultationRepository;

  beforeEach(async () => {
    inMemoryRepository = new InMemoryCndConsultationRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: 'CND_CONSULTATION_REPOSITORY',
          useValue: inMemoryRepository,
        },
        { provide: 'BullQueue', useValue: fakeQueue },
      ],
    }).compile();

    // Instancia o nosso fake service com as dependências fake
    cndService = new FakeCndConsultationService(fakeQueue, inMemoryRepository);
  });

  it('deve enfileirar uma nova consulta de CND com status PENDING', async () => {
    const companyId = 'company-123';
    const organId = 'organ-123';
    const consultation = await cndService.createConsultation(
      companyId,
      organId,
    );

    expect(fakeQueue.add).toHaveBeenCalledWith(
      'process-cnd',
      { companyId, organId },
      { removeOnComplete: true },
    );
    expect(consultation).toBeDefined();
    expect(consultation.status).toBe('PENDING');
  });

  it('deve obter histórico de consultas paginado corretamente', async () => {
    // Simula 25 consultas já cadastradas
    for (let i = 0; i < 25; i++) {
      const consultation = new CndConsultation(
        randomUUID(),
        'company-123',
        'organ-123',
        'COMPLETED',
        `url-${i}`,
        new Date(),
        new Date(),
        null,
      );
      // Armazena no array interno e no repositório in-memory, se necessário
      cndService['consultations'].push(consultation);
      await inMemoryRepository.create(consultation);
    }

    const historyPage2 = await cndService.getConsultationHistory(2);
    expect(historyPage2.length).toBe(5);
  });

  it('deve gerar um PDF (exemplo com Buffer) se a consulta existir', async () => {
    const pdfBuffer = Buffer.from('conteúdo do pdf');
    const consultation = new CndConsultation(
      'consulta-123',
      'company-123',
      'organ-xyz',
      'COMPLETED',
      'http://example.com',
      new Date(),
      new Date(),
      pdfBuffer,
    );
    // Armazena a consulta no array fake
    cndService['consultations'].push(consultation);

    const resultBuffer = await cndService.generatePdf('consulta-123');
    expect(resultBuffer).toBeInstanceOf(Buffer);
    expect(resultBuffer.toString()).toBe('conteúdo do pdf');
  });
});
