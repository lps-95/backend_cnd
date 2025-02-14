// src/http/routes/user.routes.ts
import { FastifyInstance } from 'fastify'
import { deleteUserController } from '../controllers/user/delete-user/delete-user-controller'

export async function deleteUserRoute(app: FastifyInstance) {
  app.delete(
    '/users/:userId',
    {
      schema: {
        tags: ['Usuário'],
        summary: 'Deletar um usuário',
        description: 'Deleta o usuário com o ID fornecido.',
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string', format: 'uuid' }, // Espera um UUID válido
          },
          required: ['userId'],
        },
        response: {
          204: {
            description: 'Usuário deletado com sucesso',
          },
          400: {
            description: 'Erro de validação',
          },
          404: {
            description: 'Usuário não encontrado',
          },
          500: {
            description: 'Erro interno no servidor',
          },
        },
      },
    },
    deleteUserController
  )
}
