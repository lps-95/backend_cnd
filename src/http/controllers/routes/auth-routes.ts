import type { FastifyInstance } from 'fastify'
import { authUser } from '../auth/auth-user'

async function authRoutes(app: FastifyInstance) {
  app.post('/login', authUser)
}

export default authRoutes
