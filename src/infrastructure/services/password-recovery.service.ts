/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// src/infrastructure/services/password-recovery.service.ts
import { env } from '@/config/env'; // Certifique-se de que env.JWT_SECRET está definido
import { IUserRepository } from '@/domain/repositories/user.repository';
import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, NotFoundException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class PasswordRecoveryService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly mailerService: MailerService,
  ) {}

  /**
   * Inicia o processo de recuperação de senha.
   * Busca o usuário pelo e-mail, gera um token JWT de recuperação e envia por e-mail.
   */
  async initiateRecovery(email: string): Promise<boolean> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) return false;

    // Gera um token JWT com expiração curta (ex.: 15 minutos)
    const token: string = jwt.sign(
      { sub: user.id, email: user.email },
      env.JWT_SECRET, // Non-null assertion: temos certeza de que JWT_SECRET está definido
      { expiresIn: '15m' },
    );

    // Envia o e-mail com o token. Como o MailerService é injetado, usamos o non-null assertion para indicar que ele existe.
    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Recuperação de Senha',
      text: `Utilize o seguinte token para redefinir sua senha: ${token}`,
      // Você também pode enviar um link em HTML:
      // html: `<p>Clique <a href="https://seusite.com/reset?token=${token}">aqui</a> para redefinir sua senha.</p>`,
    });

    return true;
  }

  /**
   * Redefine a senha do usuário.
   * Valida o token de recuperação e, se válido, atualiza a senha do usuário.
   */
  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    try {
      // Verifica e decodifica o token; o cast garante que "decoded" possui as propriedades sub e email
      const decoded = jwt.verify(token, env.JWT_SECRET) as {
        sub: string;
        email: string;
      };
      const user = await this.userRepository.findById(decoded.sub);
      if (!user) throw new NotFoundException('Usuário não encontrado.');

      // Gera o hash da nova senha
      const newHashedPassword = await hash(newPassword, 10);

      // Atualiza a senha do usuário; note que a propriedade é "passwordHash"
      await this.userRepository.update(user.id, {
        passwordHash: newHashedPassword,
      });

      return true;
    } catch (error: unknown) {
      console.error('Error resetting password:', error);
      return false;
    }
  }
}
