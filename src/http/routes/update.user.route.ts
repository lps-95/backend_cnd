// src/http/routes/user.routes.ts
import { FastifyInstance } from 'fastify'

import { updateUserController } from '../controllers/user/update-user/update-user-controller'
import { auth } from '../middleware/auth.middleware'

export async function updateUserRoute(app: FastifyInstance) {
  app.put(
    '/user',
    {
      preHandler: [auth], // Garantir que o usuário está autenticado
      schema: {
        tags: ['Usuário'],
        summary: 'Atualizar dados do usuário',
        description: 'Endpoint para atualizar os dados do usuário logado.',
        body: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Novo Nome' },
            email: { type: 'string', example: 'novoemail@exemplo.com' },
            password: {
              type: 'string',
              minLength: 6,
              example: 'nova-senha123',
            },
            avatar_url: {
              type: 'string',
              example: 'https://example.com/avatar.png',
            },
          },
          required: [],
        },
        response: {
          200: {
            description: 'Dados do usuário atualizados',
            type: 'object',
            properties: {
              id: {
                type: 'string',
                example: '550e8400-e29b-41d4-a716-446655440000',
              },
              name: { type: 'string', example: 'Novo Nome' },
              email: { type: 'string', example: 'novoemail@exemplo.com' },
            },
          },
          400: { description: 'Erro de validação' },
          404: { description: 'Usuário não encontrado' },
        },
      },
    },
    updateUserController
  )
}
