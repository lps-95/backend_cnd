// src/http/routes/company.routes.ts
import { updateCompanyController } from '@/http/controllers/company/update-company/update-company-controller'
import { FastifyInstance } from 'fastify'
import { auth } from '../middleware/auth.middleware'

// Define as interfaces para os parâmetros e o corpo da requisição
interface Params {
  companyId: string
}

interface Body {
  name?: string
  cnpj?: string
  logo_url?: string
  phone?: string
  cep?: string
  address?: string
  address_number?: string
  complement?: string
  district?: string
  city?: string
  state?: string
  country?: string
}

export async function updateCompanyRoute(app: FastifyInstance) {
  app.put<{ Params: Params; Body: Body }>(
    '/companies/:companyId',
    {
      preHandler: [auth], // Verificação de autenticação
      schema: {
        tags: ['Empresa'],
        summary: 'Atualizar dados da empresa',
        description: 'Endpoint para atualizar os dados de uma empresa.',
        params: {
          type: 'object',
          properties: {
            companyId: { type: 'string', format: 'uuid' },
          },
          required: ['companyId'],
        },
        body: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Nova Empresa' },
            cnpj: { type: 'string', example: '12345678000195' },
            logo_url: {
              type: 'string',
              example: 'https://example.com/logo.png',
            },
            phone: { type: 'string', example: '123456789' },
            cep: { type: 'string', example: '12345-678' },
            address: { type: 'string', example: 'Rua Exemplo' },
            address_number: { type: 'string', example: '123' },
            complement: { type: 'string', example: 'Apto 101' },
            district: { type: 'string', example: 'Centro' },
            city: { type: 'string', example: 'São Paulo' },
            state: { type: 'string', example: 'SP' },
            country: { type: 'string', example: 'Brasil' },
          },
          required: [],
        },
        response: {
          200: {
            description: 'Empresa atualizada com sucesso',
            type: 'object',
            properties: {
              id: {
                type: 'string',
                example: '550e8400-e29b-41d4-a716-446655440000',
              },
              name: { type: 'string', example: 'Nova Empresa' },
              cnpj: { type: 'string', example: '12345678000195' },
            },
          },
          400: { description: 'Erro de validação' },
          404: { description: 'Empresa não encontrada' },
        },
      },
    },
    updateCompanyController // O controller de atualização da empresa
  )
}
