import type { FastifyInstance } from 'fastify'

import { authRoutes } from './controllers/routes/authenticate'
import { usersRoute } from './controllers/routes/register'

export async function appRoute(app: FastifyInstance) {
  app.register(usersRoute)
  app.register(authRoutes)
}
