// src/http/routes/user.routes.ts
import { FastifyInstance } from 'fastify'
import { forgotPasswordController } from '../controllers/user/forgot-password/forgot.password.controller'

export async function forgotPasswordRoute(app: FastifyInstance) {
  // Rota para "Esqueci a senha"
  app.post(
    '/forgot-password',
    {
      schema: {
        tags: ['Usuário'],
        summary: 'Recuperar senha',
        description: 'Envia um link de recuperação para o e-mail do usuário.',
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
          },
          required: ['email'],
        },
        response: {
          200: {
            description: 'Link de recuperação enviado com sucesso',
            type: 'object',
            properties: {
              message: {
                type: 'string',
                example: 'Link de recuperação enviado.',
              },
            },
          },
          400: { description: 'Erro de validação' },
          500: { description: 'Erro interno do servidor' },
        },
      },
    },
    forgotPasswordController
  )
}
