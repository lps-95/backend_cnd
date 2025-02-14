import { makeDeleteUserUseCase } from '@/infrastructure/factories/make-delete-user-use-case'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function deleteUserController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const paramsSchema = z.object({
    userId: z.string().uuid(), // Garante que o ID é um UUID válido
  })

  try {
    const { userId } = paramsSchema.parse(request.params)

    const deleteUserUseCase = makeDeleteUserUseCase()
    await deleteUserUseCase.execute(userId)

    return reply.status(204).send()
  } catch (err) {
    if (err instanceof z.ZodError) {
      return reply
        .status(400)
        .send({ message: 'Erro de validação', errors: err.format() })
    }

    if (err instanceof Error) {
      return reply.status(400).send({ message: err.message })
    }

    return reply.status(500).send({ message: 'Erro interno no servidor' })
  }
}
