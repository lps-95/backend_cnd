import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { env } from '@/env'
import axios from 'axios'
import { FastifyReply, FastifyRequest } from 'fastify'
import { sign } from 'jsonwebtoken'

export async function googleCallbackController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // 🔹 Corrigindo tipagem da query
    const { code } = request.query as { code: string }

    if (!code) {
      return reply
        .status(400)
        .send({ message: 'Código de autenticação não fornecido.' })
    }

    // 🔹 Troca o código pelo token de acesso
    const { data } = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: env.GOOGLE_REDIRECT_URI,
    })

    // 🔹 Busca os dados do usuário no Google
    const { data: googleUser } = await axios.get(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: { Authorization: `Bearer ${data.access_token}` },
      }
    )

    // 🔹 Verifica se o usuário já existe no banco
    const usersRepository = new PrismaUsersRepository()
    let user = await usersRepository.findByEmail(googleUser.email)

    if (!user) {
      user = await usersRepository.createGoogleUser(
        googleUser.name,
        googleUser.email,
        googleUser.picture
      )
    }

    // 🔹 Garantindo que o usuário nunca seja null
    if (!user) {
      return reply.status(500).send({ message: 'Erro ao criar usuário' })
    }

    // 🔹 Gera um token JWT para autenticação
    const token = sign({ id: user.id, email: user.email }, env.JWT_SECRET, {
      expiresIn: '1h',
    })

    return reply.send({ token, user })
  } catch (error) {
    return reply
      .status(400)
      .send({ message: 'Erro na autenticação com Google' })
  }
}
