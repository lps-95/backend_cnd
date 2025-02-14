import { env } from '@/env'
import { BaseError } from '@/use-cases/errors/base-error'
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ZodError } from 'zod'

/**
 * Middleware global para tratamento de erros no Fastify.
 */
export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // 1) Captura erros de validação do Zod
  if (error instanceof ZodError) {
    return reply.status(400).send({
      message: 'Erro de validação',
      issues: error.format(),
    })
  }

  // 2) Captura erros de negócio (ou domínio) que estendem BaseError
  if (error instanceof BaseError) {
    return reply.status(error.statusCode).send({
      message: error.message,
    })
  }

  // 3) Em ambiente de desenvolvimento, loga o erro no console para debug
  if (env.NODE_ENV !== 'production') {
    console.error(error)
  } else {
    // Opcional: registrar erro em alguma ferramenta (Sentry, Datadog, etc.)
  }

  // 4) Se não for ZodError nem BaseError, responde com 500 (erro interno)
  return reply.status(500).send({
    message: 'Erro interno no servidor',
  })
}
