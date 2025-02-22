import { CaslAbilityFactory } from '@/tests/factories/casl/casl-ability.factory';
import { Module } from '@nestjs/common';

@Module({
  providers: [CaslAbilityFactory],
  exports: [CaslAbilityFactory], // 🔥 Exporta para outros módulos
})
export class CaslModule {}
