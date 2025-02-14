import { CndQueryRepository } from '@/domain/cnd-query/repositories/cnd-query-repository'
import { CndQuery } from '@prisma/client'

interface QueryCndRequest {
  userId: string
  companyId: string
  publicAgencyId: string
}

interface QueryCndResponse {
  cndQuery: CndQuery
}

export class QueryCndUseCase {
  constructor(private cndQueryRepository: CndQueryRepository) {}

  async execute({
    userId,
    companyId,
    publicAgencyId,
  }: QueryCndRequest): Promise<QueryCndResponse> {
    // Aqui, você chamaria o serviço de consulta da API ou scraping
    const cndQuery = await this.cndQueryRepository.create({
      userId,
      companyId,
      publicAgencyId,
      status: 'PENDING', // Exemplo de status de consulta
      requestedAt: new Date(),
    })

    return { cndQuery }
  }
}
