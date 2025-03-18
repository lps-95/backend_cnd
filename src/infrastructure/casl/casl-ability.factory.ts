// src/infrastructure/casl/casl-ability.factory.ts
import { Ability, AbilityBuilder, AbilityClass } from '@casl/ability';
import { Injectable } from '@nestjs/common';
// Use o enum da camada de domínio, não o do Prisma
import { UserRole } from '@/domain/entities/employee.entity';

export type Subjects = 'Employee' | 'Company' | 'all';
export type AppAbility = Ability<[string, Subjects]>;

// casl-ability.factory.ts
@Injectable()
export class CaslAbilityFactory {
  createForUser(
    employees: { id: string; companyId?: string; role: UserRole }[],
    companyId: string,
  ): AppAbility {
    console.log(
      `🛠 CaslAbilityFactory - Criando habilidades para employees: ${JSON.stringify(
        employees,
        null,
        2,
      )}`,
    );
    const { can, cannot, build } = new AbilityBuilder(
      Ability as AbilityClass<AppAbility>,
    );

    // Se algum funcionário é ADMIN e pertence à empresa informada, libera total
    const isAdmin = employees.some(
      (emp) => emp.role === UserRole.ADMIN && emp.companyId === companyId,
    );

    if (isAdmin) {
      can('manage', 'all');
    } else {
      // Outras regras para quem não é admin
      can('read', 'Company');
      can('read', 'Employee');
      cannot('manage', 'Company');
      cannot('manage', 'Employee');
    }

    const ability = build();
    console.log(
      `✅ CaslAbilityFactory - Habilidades criadas: ${JSON.stringify(
        ability.rules,
        null,
        2,
      )}`,
    );
    return ability;
  }
}
