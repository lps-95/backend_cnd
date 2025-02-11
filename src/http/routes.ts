import type { FastifyInstance } from 'fastify'

import { authRoutes } from './controllers/routes/authenticate'
import { userRoutes } from './controllers/routes/register'

export async function appRoute(app: FastifyInstance) {
  app.register(userRoutes)
  app.register(authRoutes)
}
