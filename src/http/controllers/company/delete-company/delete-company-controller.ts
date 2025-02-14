// src/http/controllers/company/delete-company.controller.ts
import { CompanyNotFoundError } from '@/domain/company/errors/company-not-found-error'
import { makeDeleteCompanyUseCase } from '@/infrastructure/factories/make-delete-company-use-case'
import { FastifyReply, FastifyRequest } from 'fastify'

export async function deleteCompanyController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { companyId } = request.params as { companyId: string }

  try {
    const deleteCompanyUseCase = makeDeleteCompanyUseCase()
    await deleteCompanyUseCase.execute(companyId)

    return reply.status(204).send() // No content on successful deletion
  } catch (err) {
    if (err instanceof CompanyNotFoundError) {
      return reply.status(404).send({ error: 'Company not found.' })
    }

    return reply
      .status(500)
      .send({ error: 'Erro inesperado ao deletar a empresa' }) // General error for unexpected cases
  }
}
