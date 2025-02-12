import type { FastifyInstance } from 'fastify'
import { authenticateController } from '../controllers/auth/authenticate-controller'

export async function authRoutes(app: FastifyInstance) {
  app.post(
    '/sessions',
    {
      schema: {
        tags: ['Autenticação'],
        summary: 'Autenticar usuário e retornar JWT',
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 },
          },
          required: ['email', 'password'],
        },
        response: {
          200: {
            description: 'Login bem-sucedido',
            type: 'object',
            properties: {
              token: { type: 'string' },
            },
          },
          401: {
            description: 'Credenciais inválidas',
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Invalid credentials.' },
            },
          },
        },
      },
    },
    authenticateController
  )
}
