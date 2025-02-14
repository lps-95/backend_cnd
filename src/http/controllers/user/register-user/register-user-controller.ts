import { UserAlreadyExistsError } from '@/domain/user/errors/user-already-exists-error'
import { makeRegisterUseCase } from '@/infrastructure/factories/make-register-use-case'

import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function registerUser(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const registerSchema = z.object({
    name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  })

  try {
    const { name, email, password } = registerSchema.parse(request.body)

    const registerUseCase = makeRegisterUseCase()
    const { user } = await registerUseCase.execute({ name, email, password })

    return reply
      .status(201)
      .send({ id: user.id, name: user.name, email: user.email })
  } catch (err) {
    if (err instanceof UserAlreadyExistsError) {
      return reply.status(409).send({ message: err.message })
    }

    if (err instanceof z.ZodError) {
      return reply
        .status(400)
        .send({ message: 'Erro de validação', errors: err.format() })
    }

    return reply.status(500).send({ message: 'Erro interno do servidor' })
  }
}
