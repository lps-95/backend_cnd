// src/http/controllers/user/forgot-password.controller.ts
import { makeForgotPasswordUseCase } from '@/infrastructure/factories/make-forgot-password-use-case'
import { FastifyReply, FastifyRequest } from 'fastify'

export async function forgotPasswordController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { email } = request.body as { email: string }

  try {
    const forgotPasswordUseCase = makeForgotPasswordUseCase()
    await forgotPasswordUseCase.execute({ email })

    return reply.status(200).send({ message: 'Link de recuperação enviado.' })
  } catch (error) {
    return reply
      .status(500)
      .send({ message: 'Erro ao enviar o link de recuperação.' })
  }
}
