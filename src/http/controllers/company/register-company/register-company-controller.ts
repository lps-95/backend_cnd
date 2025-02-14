// src/http/controllers/company/register-company.controller.ts
import { CompanyAlreadyExistsError } from '@/domain/company/errors/company-already-exists-error'
import { UserNotFoundError } from '@/domain/user/errors/user-not-found-error'
import { makeRegisterCompanyUseCase } from '@/infrastructure/factories/make-register-company-use-case'

import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function registerCompanyController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const registerSchema = z.object({
    name: z.string().min(2), // Validar que o nome da empresa tem pelo menos 2 caracteres
    cnpj: z.string().min(14).max(14), // Validar que o CNPJ tem 14 caracteres
  })

  const { name, cnpj } = registerSchema.parse(request.body)
  const user_id = (request.user as { id: string }).id

  try {
    const registerCompanyUseCase = makeRegisterCompanyUseCase()
    const { company } = await registerCompanyUseCase.execute({
      user_id,
      name,
      cnpj,
    })

    return reply.status(201).send(company) // Retorna a empresa criada com sucesso
  } catch (err) {
    if (err instanceof CompanyAlreadyExistsError) {
      return reply.status(409).send({ message: err.message }) // Erro de CNPJ já cadastrado
    }

    if (err instanceof UserNotFoundError) {
      return reply.status(404).send({ message: 'Usuário não encontrado' }) // Erro de usuário não encontrado
    }

    // Para outros erros inesperados, lança um erro genérico
    return reply.status(500).send({ message: 'Erro interno no servidor' })
  }
}
