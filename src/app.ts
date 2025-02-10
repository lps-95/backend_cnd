import fastify from 'fastify'
import { ZodError } from 'zod'
import { env } from './env'
import { appRoute } from './http/routes'

export const app = fastify()

app.register(appRoute)

app.setErrorHandler((error, _, reply) => {
  if (error instanceof ZodError) {
    return reply
      .status(400)
      .send({ message: 'Validation error', issue: error.format() })
  }

  if (env.NODE_ENV !== 'production') {
    console.error(error)
  } else {
    // TODO: here we shold log to on external tool like Datadog/NewRelic/Sentry
  }
  return reply.status(500).send({ message: 'Internal Server Error' })
})
