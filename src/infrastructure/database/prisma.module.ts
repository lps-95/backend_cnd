import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // ✅ Torna o PrismaService disponível para toda a aplicação
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // ✅ Exportando corretamente para outros módulos
})
export class PrismaModule {}
