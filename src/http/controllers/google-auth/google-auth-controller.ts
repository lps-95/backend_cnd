import { env } from '@/env'
import { FastifyReply, FastifyRequest } from 'fastify'

export async function googleAuthController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const googleOAuthURL = `https://accounts.google.com/o/oauth2/auth?client_id=${env.GOOGLE_CLIENT_ID}&redirect_uri=${env.GOOGLE_REDIRECT_URI}&response_type=code&scope=email profile`

  return reply.redirect(googleOAuthURL)
}
