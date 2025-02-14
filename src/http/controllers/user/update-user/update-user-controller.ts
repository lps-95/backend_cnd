import { makeUpdateUserUseCase } from '@/infrastructure/factories/make-update-user-use-case'
import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function updateUserController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const schema = z.object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    avatar_url: z.string().optional(),
  })

  const { name, email, password, avatar_url } = schema.parse(request.body)
  const userId = (request.user as { id: string }).id

  try {
    const updateUserUseCase = makeUpdateUserUseCase()
    const { user } = await updateUserUseCase.execute({
      user_id: userId,
      name,
      email,
      password,
      avatar_url,
    })

    return reply.status(200).send(user)
  } catch (err) {
    return reply.status(400).send({ error: 'Erro ao atualizar o usuário' })
  }
}
