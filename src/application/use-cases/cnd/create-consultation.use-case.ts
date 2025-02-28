import { CndConsultation } from '@/domain/entities/cnd-consultation.entity'; // Importando a entidade de consulta
import { ICndConsultationRepository } from '@/domain/repositories/cnd-consultation.repository';
import { ICompanyRepository } from '@/domain/repositories/company.repository'; // Adicionando o repositório de empresas
import { OrganService } from '@/infrastructure/services/organ.service';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class CreateConsultationUseCase {
  constructor(
    private readonly organService: OrganService,
    private readonly cndConsultationRepository: ICndConsultationRepository,
    private readonly companyRepository: ICompanyRepository, // Injetando o repositório de empresas
  ) {}

  async execute(companyId: string, organId: string) {
    // Verificar se a empresa existe
    const company = await this.companyRepository.findById(companyId);
    if (!company) throw new NotFoundException('Empresa não encontrada');

    // Buscar o órgão pelo ID
    const organ = await this.organService.search({ name: organId });
    if (!organ || organ.length === 0) {
      throw new NotFoundException('Órgão não encontrado');
    }

    // Criar a consulta de CND com status "PENDING"
    const status = 'PENDING';
    const resultUrl = `http://example.com/result/${companyId}/${organId}`; // Gerar a URL do resultado

    // Usar o método estático `create` para garantir que o ID seja gerado corretamente
    const consultation = CndConsultation.create(
      companyId, // companyId
      organId, // organId
      status, // status
      resultUrl, // resultUrl
      new Date(), // requestedAt
      null, // completedAt (ainda não completada)
    );

    // Salvar a consulta no repositório
    await this.cndConsultationRepository.create(consultation);

    // Retornar a consulta criada
    return consultation;
  }
}
