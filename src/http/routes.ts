import type { FastifyInstance } from 'fastify'

import { authRoutes } from './routes/auth.routes'
import { deleteCompanyRoute } from './routes/delete.company.route'
import { deleteUserRoute } from './routes/delete.user'
import { forgotPasswordRoute } from './routes/forgot.password.route'
import { getUserRoutes } from './routes/get.user.profile'
import { registerCompanyRoute } from './routes/register.company.routes'
import { usersRoute } from './routes/register.user'
import { resetPasswordRoute } from './routes/reset.password.route'
import { updateCompanyRoute } from './routes/update.company.route'
import { updateUserRoute } from './routes/update.user.route'

export async function appRoute(app: FastifyInstance) {
  app.register(usersRoute)
  app.register(authRoutes)
  app.register(getUserRoutes)
  app.register(deleteUserRoute)
  app.register(forgotPasswordRoute)
  app.register(resetPasswordRoute)
  app.register(registerCompanyRoute)
  app.register(deleteCompanyRoute)
  app.register(updateCompanyRoute)
  app.register(updateUserRoute)
}
