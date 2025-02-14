// src/http/controllers/company/register-company.ts
import { makeRegisterCompanyUseCase } from '@/infrastructure/factories/make-register-company-use-case'
import { CompanyAlreadyExistsError } from '@/use-cases/errors/company-already-exists-error'

import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function registerCompanyController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const registerSchema = z.object({
    name: z.string(),
    cnpj: z.string().min(14).max(126),
  })

  const { name, cnpj } = registerSchema.parse(request.body)
  const user_id = (request.user as { id: string }).id

  try {
    const registerCompanyUseCase = makeRegisterCompanyUseCase()
    const company = await registerCompanyUseCase.execute({
      user_id,
      name,
      cnpj,
    })
    return reply.status(201).send(company)
  } catch (err) {
    if (err instanceof CompanyAlreadyExistsError) {
      return reply.status(409).send({ message: err.message })
    }
    throw err
  }
}
