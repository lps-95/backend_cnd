import { PrismaUsersRepository } from '@/domain/user/repositories/prisma/prisma-users-repository'
import { env } from '@/env'
import axios from 'axios'

interface GoogleAuthRequest {
  code: string
}

export class GoogleAuthUseCase {
  constructor(private usersRepository: PrismaUsersRepository) {}

  async execute({ code }: GoogleAuthRequest) {
    const { data } = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: env.GOOGLE_REDIRECT_URI,
    })

    const googleUser = await axios.get(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: { Authorization: `Bearer ${data.access_token}` },
      }
    )

    const user = await this.usersRepository.createGoogleUser(
      googleUser.data.name,
      googleUser.data.email,
      googleUser.data.picture
    )

    return user
  }
}
