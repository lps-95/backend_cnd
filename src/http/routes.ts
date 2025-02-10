import type { FastifyInstance } from 'fastify'
import authRoutes from './controllers/routes/auth-routes'
import userRoutes from './controllers/routes/user-routes'

export async function appRoute(app: FastifyInstance) {
  app.register(userRoutes, { prefix: '/users' })
  app.register(authRoutes, { prefix: '/auth' })
}
