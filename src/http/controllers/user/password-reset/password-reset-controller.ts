import { makeForgotPasswordUseCase } from '@/use-cases/factories/make-forgot-password-use-case'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function forgotPasswordController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const schema = z.object({
    email: z.string().email(),
  })

  const { email } = schema.parse(request.body)

  try {
    const forgotPasswordUseCase = makeForgotPasswordUseCase()
    await forgotPasswordUseCase.execute({ email })

    return reply.status(200).send({ message: 'E-mail de recuperação enviado.' })
  } catch (err) {
    if (err instanceof Error) {
      return reply.status(400).send({ message: err.message }) // 🔹 Agora TypeScript reconhece que err tem .message
    }

    return reply.status(500).send({ message: 'Erro interno no servidor' }) // 🔹 Captura outros erros inesperados
  }
}
