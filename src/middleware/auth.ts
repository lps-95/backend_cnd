import { env } from '@/env';
import type { FastifyReply, FastifyRequest } from "fastify";
import jwt, { JwtPayload } from "jsonwebtoken";

interface CustomJwtPayload extends JwtPayload {
  id: string;
  email: string;
  role: string;
}

export async function auth(request: FastifyRequest, reply: FastifyReply) {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({ message: "Token não fornecido" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return reply.status(401).send({ message: "Token inválido" });
    }

    // Garantir que a chave secreta está definida
    const secret = env.JWT_SECRET;
    if (!secret) {
      console.error("Erro crítico: JWT_SECRET não definido no ambiente.");
      return reply.status(500).send({ message: "Erro interno no servidor" });
    }

    // Decodificando o token e garantindo que tem os campos esperados
    const decoded = jwt.verify(token, secret) as CustomJwtPayload;

    if (!decoded.id || !decoded.email || !decoded.role) {
      return reply.status(401).send({ message: "Token inválido" });
    }

    request.user = decoded; // Agora temos `id`, `email` e `role` disponíveis

  } catch (error) {
    return reply.status(401).send({ message: "Token inválido ou expirado" });
  }
}
