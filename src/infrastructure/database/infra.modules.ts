import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma.module';
import { PrismaEmployeeRepository } from './prisma/prisma-employee.repository';
import { PrismaUserRepository } from './prisma/prisma-user.repository';

@Module({
  imports: [PrismaModule], // ✅ Certifique-se de que PrismaModule está importado
  providers: [PrismaUserRepository, PrismaEmployeeRepository], // ✅ Registrando o repositório corretamente
  exports: [PrismaUserRepository, PrismaEmployeeRepository], // ✅ Exportando para que outros módulos tenham acesso
})
export class InfraModule {}
