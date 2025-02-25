// src/application/use-cases/auth/login-user.use-case.ts
import { InvalidCredentialsException } from '@/application/exceptions/auth/invalid-credentials.exception';
import { IUserRepository } from '@/domain/repositories/user.repository';
import { UserDomainService } from '@/domain/services/user-domain.service';
import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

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
    const user = await this.userRepository.findByEmail(email.toLowerCase());
    if (
      !user ||
      !(await this.userDomainService.validatePassword(user, password))
    ) {
      throw new InvalidCredentialsException();
    }

    // Gera o access token com expiração curta e o refresh token com expiração maior
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return { accessToken, refreshToken };
  }
}
