// src/http/controllers/user/reset-password.controller.ts
import { makeResetPasswordUseCase } from '@/infrastructure/factories/make-reset-password-use-case'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function resetPasswordController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const schema = z.object({
    token: z.string(), // Token de redefinição de senha
    newPassword: z.string().min(6), // Nova senha
  })

  const { token, newPassword } = schema.parse(request.body)

  try {
    const resetPasswordUseCase = makeResetPasswordUseCase()
    await resetPasswordUseCase.execute({ token, newPassword })

    return reply.status(200).send({ message: 'Senha redefinida com sucesso.' })
  } catch (err) {
    if (err instanceof Error) {
      return reply.status(400).send({ message: err.message }) // Melhor mensagem de erro
    }

    return reply.status(500).send({ message: 'Erro interno no servidor' }) // Erro inesperado
  }
}
