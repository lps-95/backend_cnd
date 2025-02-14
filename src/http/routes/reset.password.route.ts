// src/http/routes/user.routes.ts
import { FastifyInstance } from 'fastify'
import { resetPasswordController } from '../controllers/user/password-reset/reset.password.controller'

export async function resetPasswordRoute(app: FastifyInstance) {
  app.post(
    '/reset-password',
    {
      schema: {
        tags: ['Usuário'],
        summary: 'Redefinir senha',
        description:
          'Redefine a senha do usuário com base no token de recuperação.',
        body: {
          type: 'object',
          properties: {
            token: { type: 'string' }, // O token para validação
            newPassword: { type: 'string', minLength: 6 },
          },
          required: ['token', 'newPassword'],
        },
        response: {
          200: {
            description: 'Senha redefinida com sucesso',
            type: 'object',
            properties: {
              message: {
                type: 'string',
                example: 'Senha redefinida com sucesso.',
              },
            },
          },
          400: { description: 'Erro de validação' },
          404: { description: 'Token inválido ou expirado' },
          500: { description: 'Erro interno do servidor' },
        },
      },
    },
    resetPasswordController
  )
}
