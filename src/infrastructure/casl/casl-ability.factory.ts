// src/infrastructure/casl/casl-ability.factory.ts
import { Ability, AbilityBuilder, AbilityClass } from '@casl/ability';
import { Injectable } from '@nestjs/common';
// Use o enum da camada de domínio, não o do Prisma
import { UserRole } from '@/domain/entities/employee.entity';

export type Subjects = 'Employee' | 'Company' | 'all';
export type AppAbility = Ability<[string, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: {
    id: string;
    companyId?: string;
    role?: UserRole;
  }): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<
      Ability<[string, Subjects]>
    >(Ability as AbilityClass<AppAbility>);
    if (user.role === UserRole.ADMIN) {
      // Usuário ADMIN pode gerenciar tudo
      can('manage', 'all');
    } else {
      // Outros usuários podem apenas ler (ou conforme sua regra)
      can('read', 'Company');
      can('read', 'Employee');
      cannot('manage', 'Company');
      cannot('manage', 'Employee');
    }
    return build();
  }
}

