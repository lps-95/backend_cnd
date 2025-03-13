import { Global, Module, forwardRef } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { LoginUserUseCase } from '@/application/auth/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '@/application/auth/use-cases/logout-user.use-case';
import { env } from '@/config/env';

import { PoliciesGuard } from '@/infrastructure/auth/guards/policies.guard';
import { InfraModule } from '@/infrastructure/database/infra.modules';
import { CaslModule } from '@/tests/factories/casl/casl-ability.module';

import { UsersModule } from '@/infrastructure/modules/users/user.module';

import { RefreshTokenService } from '@/infrastructure/services/refresh-token.service';
import { TokenBlacklistService } from '@/infrastructure/services/token-blacklist.service';
import { TokenService } from '@/infrastructure/services/token.service';
import { AuthController } from '@/interfaces/http/auth/auth.controller';

import { RefreshTokenUseCase } from '@/application/auth/use-cases/refresh-token.use-case';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { PrismaRefreshTokenRepository } from '@/infrastructure/database/prisma/prisma-refresh-token.repository';
import { LocalStrategy } from '../../auth/strategies/local.strategy';
import { AuthService } from '../../services/auth.service';

@Global()
@Module({
  imports: [
    InfraModule,
    CaslModule,
    PassportModule,
    JwtModule.register({
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
    forwardRef(() => UsersModule),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: PoliciesGuard,
    },
    {
      provide: 'REFRESH_TOKEN_REPOSITORY',
      useClass: PrismaRefreshTokenRepository, // ou outro repositório que você tenha implementado
    },
    AuthService,
    JwtAuthGuard,
    LocalStrategy,
    LoginUserUseCase,
    TokenService,
    LogoutUserUseCase,
    RefreshTokenUseCase,
    RefreshTokenUseCase,
    RefreshTokenService,
    TokenBlacklistService,
  ],
  controllers: [AuthController],
  exports: [
    AuthService,
    JwtAuthGuard,
    LocalStrategy,
    JwtModule,
    LoginUserUseCase,
    RefreshTokenUseCase,
    RefreshTokenUseCase,
    LogoutUserUseCase,
    RefreshTokenService,
    TokenBlacklistService,
  ],
})
export class AuthModule {}
