// src/http/controllers/company/update-company/update-company-controller.ts
import { makeUpdateCompanyUseCase } from '@/infrastructure/factories/make-update-company-use-case'
import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function updateCompanyController(
  request: FastifyRequest<{
    Params: { companyId: string }
    Body: {
      name?: string
      cnpj?: string
      phone?: string
      cep?: string
      address?: string
      address_number?: string
      complement?: string
      district?: string
      city?: string
      state?: string
      country?: string
    }
  }>,
  reply: FastifyReply
) {
  const schema = z.object({
    name: z.string().optional(),
    cnpj: z.string().optional(),
    phone: z.string().optional(),
    cep: z.string().optional(),
    address: z.string().optional(),
    address_number: z.string().optional(),
    complement: z.string().optional(),
    district: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  })

  try {
    const { companyId } = request.params
    const updateData = schema.parse(request.body)

    const updateCompanyUseCase = makeUpdateCompanyUseCase() // Em produção, essa factory decide a dependência
    const { company } = await updateCompanyUseCase.execute({
      companyId,
      ...updateData,
    })
    return reply.status(200).send(company)
  } catch (err) {
    console.error(err)
    return reply.status(500).send({ error: 'Internal Server Error' })
  }
}
