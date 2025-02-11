import '@fastify/jwt'

declare module 'fastify' {
  interface FastifyRequest {
    jwt: {
      verify: <T>(token: string) => Promise<T>
    }
    user: {
      id: string
      email: string
      role: string
    }
  }
}
