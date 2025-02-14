// src/http/routes/company.routes.ts
import { FastifyInstance } from 'fastify'

import { deleteCompanyController } from '../controllers/company/delete-company/delete-company-controller'
import { auth } from '../middleware/auth.middleware'

export async function deleteCompanyRoute(app: FastifyInstance) {
  app.delete(
    '/companies/:companyId',
    {
      preHandler: [auth], // Verificação de autenticação
      schema: {
        tags: ['Empresa'],
        summary: 'Deletar uma empresa',
        description: 'Deleta uma empresa com o ID fornecido.',
        params: {
          type: 'object',
          properties: {
            companyId: { type: 'string', format: 'uuid' }, // Garante que o ID da empresa é um UUID válido
          },
          required: ['companyId'],
        },
        response: {
          204: {
            description: 'Empresa deletada com sucesso',
          },
          404: {
            description: 'Empresa não encontrada',
            type: 'object',
            properties: {
              error: { type: 'string', example: 'Empresa não encontrada' },
            },
          },
          500: {
            description: 'Erro interno do servidor',
            type: 'object',
            properties: {
              error: { type: 'string', example: 'Erro inesperado' },
            },
          },
        },
      },
    },
    deleteCompanyController
  )
}
