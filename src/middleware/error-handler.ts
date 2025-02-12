import { env } from '@/env'
import { BaseError } from '@/use-cases/errors/base-error'
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ZodError } from 'zod'

export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // 🔹 Captura erros de validação do Zod
  if (error instanceof ZodError) {
    return reply.status(400).send({
      message: 'Erro de validação',
      issues: error.format(),
    })
  }

  // 🔹 Captura erros personalizados que estendem BaseError
  if (error instanceof BaseError) {
    return reply.status(error.statusCode).send({ message: error.message })
  }

  // 🔹 Log do erro em desenvolvimento
  if (env.NODE_ENV !== 'production') {
    console.error(error)
  } else {
    // 🔹 TODO: Registrar erro em uma ferramenta externa como Datadog/NewRelic/Sentry
    // Exemplo:
    // Sentry.captureException(error)
  }

  return reply.status(500).send({
    message: 'Erro interno no servidor',
  })
}
