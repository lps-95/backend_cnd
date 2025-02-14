import { env } from '@/env'
import nodemailer from 'nodemailer'
import { InvalidEmailFormatError } from '../../errors/invalid-email-format-error'
import type { PrismaPasswordResetRepository } from '../../repositories/prisma/prisma-password- reset-repository'
import type { PrismaUsersRepository } from '../../repositories/prisma/prisma-users-repository'

interface ForgotPasswordRequest {
  email: string
}

export class ForgotPasswordUseCase {
  constructor(
    private usersRepository: PrismaUsersRepository,
    private passwordResetRepository: PrismaPasswordResetRepository
  ) {}

  async execute({ email }: ForgotPasswordRequest) {
    const user = await this.usersRepository.findByEmail(email)
    if (!user) {
      throw new InvalidEmailFormatError()
    }

    const expiresAt = new Date(Date.now() + 1000 * 60 * 30) // 30 minutos de validade
    const resetToken = await this.passwordResetRepository.create(
      user.id,
      expiresAt
    )

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    })

    const resetLink = `${env.FRONTEND_URL}/reset-password?token=${resetToken.id}`

    await transporter.sendMail({
      from: `"Suporte" <${env.SMTP_USER}>`,
      to: email,
      subject: 'Recuperação de Senha',
      html: `<p>Clique no link para redefinir sua senha: <a href="${resetLink}">${resetLink}</a></p>`,
    })
  }
}
