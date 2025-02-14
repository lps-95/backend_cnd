import type { FastifyInstance } from 'fastify'

import { authRoutes } from './routes/auth.routes'
import { deleteUserRoute } from './routes/delete.user'
import { forgotPasswordRoute } from './routes/forgot.password.route'
import { getUserRoutes } from './routes/get.user.profile'
import { companyRoutes } from './routes/register.company'
import { usersRoute } from './routes/register.user'
import { resetPasswordRoute } from './routes/reset.password.route'

export async function appRoute(app: FastifyInstance) {
  app.register(usersRoute)
  app.register(authRoutes)
  app.register(companyRoutes)
  app.register(getUserRoutes)
  app.register(deleteUserRoute)
  app.register(forgotPasswordRoute)
  app.register(resetPasswordRoute)
}
