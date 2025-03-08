import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './infrastructure/modules/auth/auth.module';
import { CndModule } from './infrastructure/modules/cnd/cnd.module';
import { CompanyModule } from './infrastructure/modules/companies/companies.module';
import { EmployeeModule } from './infrastructure/modules/employee/employee.module';
import { OrganModule } from './infrastructure/modules/organ/organ.module';
import { UsersModule } from './infrastructure/modules/users/user.module';
import { ScrapingModule } from '@/infrastructure/modules/scraping/scraping.module';

@Module({
  imports: [
    // Configuração global das variáveis de ambiente
    ConfigModule.forRoot({
      isGlobal: true, // Variáveis de ambiente globalmente acessíveis
    }),

    // Módulo de banco de dados (Prisma)
    PrismaModule, // ✅ Agora está disponível para toda a aplicação

    // Módulos principais da aplicação
    UsersModule, // Módulo de usuários
    CompanyModule, // Módulo de empresas
    AuthModule, // Módulo de autenticação
    OrganModule, // Módulo de órgãos
    CndModule, // Módulo de consultas de CND
    EmployeeModule, // Módulo de funcionário
    ScrapingModule,
  ],
})
export class AppModule {
  // Aqui podemos adicionar mais lógicas ou customizações, se necessário
}
