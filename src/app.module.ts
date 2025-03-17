// src/app.module.ts
import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { ScrapingModule } from '@/infrastructure/modules/scraping/scraping.module';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './infrastructure/modules/auth/auth.module';
import { CndModule } from './infrastructure/modules/cnd/cnd.module';
import { CompanyModule } from './infrastructure/modules/companies/companies.module';
import { EmployeeModule } from './infrastructure/modules/employee/employee.module';
import { OrganModule } from './infrastructure/modules/organ/organ.module';
import { UsersModule } from './infrastructure/modules/users/user.module';
import { RedisService } from './infrastructure/services/redis.service';
import { QueueModule } from './infrastructure/modules/queues/queue.module';

@Module({
  imports: [
    // Configuração global das variáveis de ambiente
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    UsersModule,
    CompanyModule,
    AuthModule,
    OrganModule,
    CndModule,
    EmployeeModule,
    ScrapingModule,
    QueueModule
  ],
  providers: [RedisService],
  exports: [RedisService],
})
export class AppModule {}
