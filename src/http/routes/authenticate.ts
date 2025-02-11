import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { authUser } from '../controllers/auth/authenticate'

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
    async (request: FastifyRequest, reply: FastifyReply) => {
      return authUser(request, reply) // ✅ Agora passamos `request, reply` corretamente
    }
  )
}
