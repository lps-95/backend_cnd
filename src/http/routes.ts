import type { FastifyInstance } from 'fastify'
import { register } from './controllers/register-user/register-user'

export async function appRoute(app: FastifyInstance) {
  app.post('/users', register)
}
