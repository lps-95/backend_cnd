import { FastifyInstance } from 'fastify'
import { registerCompanyController } from '../controllers/company/register-company/register-company-controller'
import { auth } from '../middleware/auth.middleware' // Middleware de autenticação

export async function registerCompanyRoute(app: FastifyInstance) {
  app.post(
    '/companies',
    {
      preHandler: [auth], // Garantindo que o usuário esteja autenticado
      schema: {
        tags: ['Empresa'],
        summary: 'Registrar uma nova empresa',
        description: 'Endpoint para registrar uma nova empresa no sistema.',
        body: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 2, example: 'Minha Empresa' },
            cnpj: {
              type: 'string',
              minLength: 14,
              maxLength: 14,
              example: '12345678000195',
            },
          },
          required: ['name', 'cnpj'],
        },
        response: {
          201: {
            description: 'Empresa criada com sucesso',
            type: 'object',
            properties: {
              id: {
                type: 'string',
                format: 'uuid',
                example: '550e8400-e29b-41d4-a716-446655440000',
              },
              name: { type: 'string', example: 'Minha Empresa' },
              cnpj: { type: 'string', example: '12345678000195' },
            },
          },
          409: {
            description: 'Erro - CNPJ já cadastrado',
            type: 'object',
            properties: {
              message: { type: 'string', example: 'CNPJ já existe' },
            },
          },
        },
      },
    },
    registerCompanyController
  )
}
