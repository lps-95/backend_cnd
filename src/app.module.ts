import { PrismaModule } from '@/infrastructure/database/prisma.module';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './infrastructure/modules/auth/auth.module';

import { CompanyModule } from './infrastructure/modules/companies/companies.module';
import { OrganModule } from './infrastructure/modules/organ/organ.module';
import { UsersModule } from './infrastructure/modules/users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule, // ✅ Agora está disponível para toda a aplicação
    UsersModule,
    CompanyModule,
    AuthModule,
    OrganModule,
  ],
})
export class AppModule {}
