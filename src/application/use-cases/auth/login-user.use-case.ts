import { InvalidCredentialsException } from '@/application/exceptions/auth/invalid-credentials.exception';
import { UsersService } from '@/infrastructure/services/user.service';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';

@Injectable()
export class LoginUserUseCase {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async execute(email: string, password: string) {
    console.log(`🔍 Tentando encontrar usuário com email: ${email}`);

    const user = await this.usersService.findByEmail(email);
    // Uniformizando: se o usuário não for encontrado, lança InvalidCredentialsException
    if (!user) {
      console.log(`❌ Usuário com email ${email} não encontrado.`);
      throw new InvalidCredentialsException();
    }

    console.log(`✅ Usuário encontrado:`, user);

    if (!user.passwordHash) {
      console.log(`❌ Usuário não tem hash de senha armazenado.`);
      throw new InvalidCredentialsException();
    }

    console.log(`🔑 Comparando senha...`);
    console.log(`🔹 Senha digitada: ${password}`);
    console.log(`🔹 Hash armazenado: ${user.passwordHash}`);

    const isPasswordValid = await compare(password, user.passwordHash);
    if (!isPasswordValid) {
      console.log(`❌ Senha incorreta para o usuário ${email}`);
      throw new InvalidCredentialsException();
    }

    console.log(`🔐 Gerando tokens para o usuário: ${email}`);
    // Usando arrow function para evitar problemas de contexto e não declarar parâmetros desnecessários
    const accessToken = this.jwtService.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '15m' },
    );

    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      { expiresIn: '7d' },
    );

    return { access_token: accessToken, refresh_token: refreshToken };
  }
}
