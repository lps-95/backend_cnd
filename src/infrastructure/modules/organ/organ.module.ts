import { InfraModule } from '@/infrastructure/database/infra.modules';
import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { AuthModule } from '@/infrastructure/modules/auth/auth.module'; // IMPORTANTE!
import { OrganService } from '@/infrastructure/services/organ.service';
import { RedisService } from '@/infrastructure/services/redis.service';
import { OrganController } from '@/interfaces/http/organ/organ.controller';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CaslModule } from '../casl/casl.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    InfraModule,
    CaslModule,
    AuthModule, // Garante que o JwtService e o JwtAuthGuard sejam providos corretamente
  ],
  controllers: [OrganController],
  providers: [OrganService, RedisService],
  exports: [OrganService],
})
export class OrganModule {}
