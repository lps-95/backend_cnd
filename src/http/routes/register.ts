import type { FastifyInstance } from 'fastify'
import { registerUser } from '../controllers/user/register-user/register-user-controller'

export async function usersRoute(app: FastifyInstance) {
  app.post(
    '/users',
    {
      schema: {
        tags: ['Usuários'],
        summary: 'Registrar um novo usuário',
        description: 'Endpoint para registrar um novo usuário no sistema.',
        body: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 2, example: 'João Silva' },
            email: {
              type: 'string',
              format: 'email',
              example: 'joao@email.com',
            },
            password: { type: 'string', minLength: 6, example: '123456' },
          },
          required: ['name', 'email', 'password'],
        },
        response: {
          201: {
            description: 'Usuário criado com sucesso',
            type: 'object',
            properties: {
              id: {
                type: 'string',
                format: 'uuid',
                example: '550e8400-e29b-41d4-a716-446655440000',
              },
              name: { type: 'string', example: 'João Silva' },
              email: { type: 'string', example: 'joao@email.com' },
            },
          },
          409: {
            description: 'Erro - E-mail já cadastrado',
            type: 'object',
            properties: {
              message: { type: 'string', example: 'E-mail already exists' },
            },
          },
        },
      },
    },
    registerUser
  )
}
