import type { FastifyInstance } from 'fastify'


export async function userRoutes(app: FastifyInstance) {
  app.get(
    '/profile',
    {
      schema: {
        tags: ['Usuário'],
        summary: 'Obter perfil do usuário logado',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            description: 'Perfil do usuário',
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string', nullable: true },
              email: { type: 'string' },
              avatar_url: { type: 'string', nullable: true },
              created_at: { type: 'string', format: 'date-time' },
            },
          },
          401: {
            description: 'Não autenticado',
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Unauthorized' },
            },
          },
        },
      },
    },
    getUserProfileController
  )
}
