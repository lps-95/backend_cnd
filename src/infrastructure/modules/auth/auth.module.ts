import { Global, Module, forwardRef } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { LoginUserUseCase } from '@/application/auth/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '@/application/auth/use-cases/logout-user.use-case';
import { env } from '@/config/env';

import { PoliciesGuard } from '@/infrastructure/auth/guards/policies.guard';
import { InfraModule } from '@/infrastructure/database/infra.modules';

import { UsersModule } from '@/infrastructure/modules/users/user.module';

import { RefreshTokenService } from '@/infrastructure/services/refresh-token.service';
import { TokenBlacklistService } from '@/infrastructure/services/token-blacklist.service';
import { TokenService } from '@/infrastructure/services/token.service';
import { AuthController } from '@/interfaces/http/auth/auth.controller';

import { RefreshTokenUseCase } from '@/application/auth/use-cases/refresh-token.use-case';
import { JwtAuthGuard } from '@/infrastructure/auth/guards/jwt-guard.auth';
import { CaslAbilityFactory } from '@/infrastructure/casl/casl-ability.factory';
import { PrismaCompanyRepository } from '@/infrastructure/database/prisma/prisma-company.repository';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { PrismaRefreshTokenRepository } from '@/infrastructure/database/prisma/prisma-refresh-token.repository';
import { LocalStrategy } from '../../auth/strategies/local.strategy';
import { AuthService } from '../../services/auth.service';
import { CaslModule } from '../casl/casl.module';
@Global()
@Module({
  imports: [
    InfraModule, // ✅ Garante que todos os repositórios Prisma estejam disponíveis
    CaslModule,
    PassportModule,
    JwtModule.register({
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
    forwardRef(() => UsersModule),
  ],
  providers: [
    CaslAbilityFactory,
    PrismaEmployeeRepository, // ✅ Adicionando o repositório Prisma manualmente
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // Executa primeiro
    },
    {
      provide: APP_GUARD,
      useClass: PoliciesGuard,
    },
    {
      provide: 'COMPANY_REPOSITORY',
      useClass: PrismaCompanyRepository,
    },
    {
      provide: 'REFRESH_TOKEN_REPOSITORY',
      useClass: PrismaRefreshTokenRepository,
    },
    AuthService,
    JwtAuthGuard,
    LocalStrategy,
    LoginUserUseCase,
    TokenService,
    LogoutUserUseCase,
    RefreshTokenUseCase,
    RefreshTokenService,
    TokenBlacklistService,
  ],
  controllers: [AuthController],
  exports: [
    AuthService,
    JwtAuthGuard,
    LocalStrategy,
    CaslAbilityFactory,
    PrismaEmployeeRepository,
    JwtModule,
    LoginUserUseCase,
    RefreshTokenUseCase,
    LogoutUserUseCase,
    RefreshTokenService,
    TokenBlacklistService,
  ],
})
export class AuthModule {}
