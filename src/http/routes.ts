import type { FastifyInstance } from 'fastify'

import { authRoutes } from './routes/authenticate'
import { usersRoute } from './routes/register'
import { companyRoutes } from './routes/register-company'

export async function appRoute(app: FastifyInstance) {
  app.register(usersRoute)
  app.register(authRoutes)
  app.register(companyRoutes)
}
