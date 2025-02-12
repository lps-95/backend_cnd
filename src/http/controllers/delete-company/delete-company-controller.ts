import { makeDeleteCompanyUseCase } from '@/use-cases/factories/make-delete-company-use-case'
import type { FastifyReply, FastifyRequest } from 'fastify'

export async function deleteCompanyController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { companyId } = request.params as { companyId: string }

  try {
    const deleteCompanyUseCase = makeDeleteCompanyUseCase()
    await deleteCompanyUseCase.execute(companyId)

    return reply.status(204).send()
  } catch (err) {
    if (err instanceof Error) {
      return reply.status(400).send({ error: err.message })
    }
    return reply.status(400).send({ error: 'Erro inesperado' })
  }
}
