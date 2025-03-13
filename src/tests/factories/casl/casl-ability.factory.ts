import type { Employee } from '@/domain/entities/employee.entity';
import { UserRole } from '@/domain/entities/employee.entity'; // Importa o enum
import { Action, Subject } from '@/infrastructure/auth/permissions';
import { AbilityBuilder, AbilityClass, PureAbility } from '@casl/ability';
import { Injectable } from '@nestjs/common';

export type AppAbility = PureAbility<[Action, Subject | 'all']>;

@Injectable()
export class CaslAbilityFactory {
  createForUser(employees: Employee[], companyId: string) {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(
      PureAbility as AbilityClass<AppAbility>,
    );

    // Verifica se o usuário tem um papel na empresa
    const userRole = employees.find((emp) => emp.companyId === companyId)?.role;

    if (userRole === UserRole.ADMIN) {
      can(Action.Manage, 'all'); // Administrador pode tudo
    } else if (userRole === UserRole.EMPLOYEE) {
      can(Action.Read, Subject.User);
      can(Action.Read, Subject.Company, { id: companyId });
      can(Action.Create, Subject.CND);
      cannot(Action.Delete, Subject.CND);
    } else {
      cannot(Action.Manage, 'all'); // Sem papel = Sem permissão
    }

    return build();
  }
}
