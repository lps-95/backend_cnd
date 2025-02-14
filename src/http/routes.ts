import type { FastifyInstance } from 'fastify'

import { authRoutes } from './routes/auth.routes'
import { getUserRoutes } from './routes/get-profile'
import { usersRoute } from './routes/register.user'
import { companyRoutes } from './routes/register-company'

export async function appRoute(app: FastifyInstance) {
  app.register(usersRoute)
  app.register(authRoutes)
  app.register(companyRoutes)
  app.register(getUserRoutes)
}
