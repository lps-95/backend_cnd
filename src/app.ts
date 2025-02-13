import fastifyCookie from '@fastify/cookie'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUI from '@fastify/swagger-ui'
import fastify from 'fastify'
import { errorHandler } from './http/middleware/error-handler'
import { appRoute } from './http/routes'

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

// ✅ Define um único middleware global de tratamento de erros
app.setErrorHandler(errorHandler)
