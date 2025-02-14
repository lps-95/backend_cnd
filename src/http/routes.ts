import type { FastifyInstance } from 'fastify'

import { authRoutes } from './routes/auth.routes'
import { getUserRoutes } from './routes/get.user.profile'
import { usersRoute } from './routes/register.user'
import { companyRoutes } from './routes/register.company'
import { deleteUserRoute } from './routes/delete.user'

export async function appRoute(app: FastifyInstance) {
  app.register(usersRoute)
  app.register(authRoutes)
  app.register(companyRoutes)
  app.register(getUserRoutes)
  app.register(deleteUserRoute)
}
