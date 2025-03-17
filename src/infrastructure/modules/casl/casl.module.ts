import { CaslAbilityFactory } from '@/infrastructure/casl/casl-ability.factory';
import { Module } from '@nestjs/common';

@Module({
  providers: [
    CaslAbilityFactory,
    {
      provide: 'CASL_ABILITY_FACTORY', // 💡 Registra o provider para ser injetado
      useClass: CaslAbilityFactory,
    },
  ],
  exports: ['CASL_ABILITY_FACTORY'], // 🔥 Exporta para outros módulos
})
export class CaslModule {}

