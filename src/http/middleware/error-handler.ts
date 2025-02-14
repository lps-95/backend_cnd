// src/http/middleware/error-handler.ts
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ZodError } from 'zod'

import { env } from '@/env'
import { BaseError } from '@/use-cases/errors/base-error'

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

  // 3) Em ambiente de desenvolvimento, logar o erro no console para debug
  if (env.NODE_ENV !== 'production') {
    console.error(error)
  } else {
    // Opcional: Registrar erro em alguma ferramenta de observabilidade (Sentry, Datadog etc.)
    // Sentry.captureException(error)
  }

  // 4) Se não for ZodError nem BaseError, responde com 500 (erro interno)
  return reply.status(500).send({
    message: 'Erro interno no servidor',
  })
}
