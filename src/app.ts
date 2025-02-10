import fastify from 'fastify'
import { ZodError } from 'zod'
import { env } from './env'
import { appRoute } from './http/routes'

export const app = fastify({
  logger: true, // Ativa logs para melhor debug
})

// Registra todas as rotas
app.register(appRoute)

// Middleware de tratamento de erros globais
app.setErrorHandler((error, _, reply) => {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      message: 'Erro de validação',
      issues: error.format(),
    })
  }

  if (env.NODE_ENV !== 'production') {
    console.error(error)
  } else {
    // TODO: Registrar erro em uma ferramenta externa como Datadog/NewRelic/Sentry
  }

  return reply.status(500).send({
    message: 'Erro interno no servidor',
  })
})
