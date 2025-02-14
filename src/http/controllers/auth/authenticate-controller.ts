import { InvalidCredentialsError } from '@/domain/auth/errors/invalid-credentials-error'
import { makeAuthenticateUseCase } from '@/infrastructure/factories/make-authenticate-use-case'

import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function authenticateController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const authBodySchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
  })

  try {
    const { email, password } = authBodySchema.parse(request.body)

    const authenticateUseCase = makeAuthenticateUseCase()

    const { token, sessionId } = await authenticateUseCase.execute({
      email,
      password,
    })

    return reply.status(200).send({ token, sessionId })
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      return reply.status(401).send({ message: err.message })
    }

    if (err instanceof z.ZodError) {
      return reply
        .status(400)
        .send({ message: 'Erro de validação', errors: err.format() })
    }

    return reply.status(500).send({ message: 'Erro interno no servidor' })
  }
}
