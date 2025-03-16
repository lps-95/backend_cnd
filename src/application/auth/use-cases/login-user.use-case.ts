// src/application/use-cases/auth/login-user.use-case.ts

import { IUserRepository } from '@/domain/repositories/user.repository';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidCredentialsException } from '../exceptions/invalid-credentials.exception';

@Injectable()
export class LoginUserUseCase {
  constructor(
    // Injeção de dependências, permitindo testar isoladamente
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly userDomainService: UserDomainService,
    private readonly jwtService: JwtService,
  ) {}

  async execute(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    console.log('🔍 Buscando usuário com e-mail:', email);

    const user = await this.userRepository.findByEmail(email.toLowerCase());

    console.log('🟢 Usuário encontrado:', user);

    if (!user) {
      console.log('❌ Usuário não existe no banco');
      throw new InvalidCredentialsException();
    }

    console.log('🔐 Comparando senha...');

    const isPasswordValid = await this.userDomainService.validatePassword(
      user,
      password,
    );

    console.log('🔑 Senha válida?', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Senha incorreta');
      throw new InvalidCredentialsException();
    }

    // Gera o access token e refresh token
    const payload = {
      sub: user.id,
      email: user.email,
      employees: user.employees,
    };
    console.log('🛠 Payload antes da geração do token:', payload);
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    console.log('✅ Tokens gerados:', { accessToken, refreshToken });

    return { accessToken, refreshToken };
  }
}
