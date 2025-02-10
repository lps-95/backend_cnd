import type { FastifyInstance } from 'fastify'
import { register } from '../register-user/register-user'

async function userRoutes(app: FastifyInstance) {
  app.post('/', register)
}

export default userRoutes
