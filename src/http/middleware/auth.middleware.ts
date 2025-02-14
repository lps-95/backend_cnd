import { PrismaSessionsRepository } from '@/domain/auth/repositories/prisma/prisma-session-repository'
import { env } from '@/env'

import type { FastifyReply, FastifyRequest } from 'fastify'
import jwt, { JwtPayload, TokenExpiredError } from 'jsonwebtoken'

interface CustomJwtPayload extends JwtPayload {
  id: string
  sessionId: string
}

const sessionsRepository = new PrismaSessionsRepository()

export async function auth(request: FastifyRequest, reply: FastifyReply) {
  try {
    const authHeader = request.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply
        .status(401)
        .send({ message: 'Token não fornecido ou inválido' })
    }

    const tokenParts = authHeader.split(' ')

    if (tokenParts.length !== 2) {
      return reply.status(401).send({ message: 'Formato do token inválido' })
    }

    const token = tokenParts[1]
    const decoded = jwt.verify(token, env.JWT_SECRET) as CustomJwtPayload

    if (!decoded.id || !decoded.sessionId) {
      return reply.status(401).send({ message: 'Token malformado' })
    }

    // Verificar se a sessão ainda é válida
    const session = await sessionsRepository.findById(decoded.sessionId)
    if (!session || new Date(session.expires_at) < new Date()) {
      reply.clearCookie('token') // 🔹 Caso use cookies para autenticação
      return reply
        .status(401)
        .send({ message: 'Sessão expirada. Faça login novamente.' })
    }

    request.user = {
      id: decoded.id, // 🔹 Passando o ID diretamente para evitar problemas
      sessionId: decoded.sessionId,
    }
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      return reply
        .status(401)
        .send({ message: 'Token expirado. Faça login novamente.' })
    }

    return reply.status(401).send({ message: 'Token inválido ou expirado' })
  }
}
