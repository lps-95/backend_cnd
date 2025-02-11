import type { FastifyReply, FastifyRequest } from 'fastify'

interface JwtPayload {
  id: string
  email: string
  role: string
}

export async function auth(request: FastifyRequest, reply: FastifyReply) {
  try {
    const authHeader = request.headers.authorization
    if (!authHeader) {
      return reply.status(401).send({ message: 'Token não fornecido' })
    }

    const token = authHeader.split(' ')[1]

    // ✅ Agora estamos garantindo que `request.user` será um JwtPayload
    const decoded = await request.jwt.verify<JwtPayload>(token)

    request.user = decoded as JwtPayload // ✅ Forçamos o TypeScript a reconhecer `request.user`
  } catch (error) {
    return reply.status(401).send({ message: 'Token inválido ou expirado' })
  }
}
