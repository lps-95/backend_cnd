import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUI from '@fastify/swagger-ui'
import fastify from 'fastify'
import { ZodError } from 'zod'
import { env } from './env'
import { appRoute } from './http/routes'
import fastifyCookie from '@fastify/cookie'

export const app = fastify({
  ajv: {
    customOptions: {
      strict: false, // 🔥 Corrige o erro de "unknown keyword: example"
    },
  },
})

// ✅ Configurar Swagger para documentação da API
app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'API de Consulta de CND',
      description:
        'Documentação da API para consulta de Certidões Negativas de Débitos.',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
})

// ✅ Criar a interface gráfica do Swagger (Swagger UI)
app.register(fastifySwaggerUI, {
  routePrefix: '/docs',
})

// Registra todas as rotas
app.register(appRoute)

app.register(fastifyCookie)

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
