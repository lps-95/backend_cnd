// src/application/use-cases/company/add-employee.use-case.ts
import { AddEmployeePermissionException } from '@/application/employee/exceptions/add-employee-permission.exception';
import { UserRole } from '@/domain/entities/employee.entity';
import { IEmployeeRepository } from '@/domain/repositories/employee.repository';
import { CaslAbilityFactory } from '@/infrastructure/casl/casl-ability.factory';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AddEmployeeUseCase {
  constructor(
    private readonly employeeRepository: PrismaEmployeeRepository,
    private readonly caslAbilityFactory: CaslAbilityFactory,
  ) {}

  /**
   * Associa um novo usuário à empresa, verificando as permissões do usuário atual.
   * O parâmetro currentUserRole deve ser do tipo UserRole (do domínio).
   */
  async execute(
    currentUserId: string,
    companyId: string,
    newUserId: string,
    role: UserRole = UserRole.EMPLOYEE,
    currentUserRole: UserRole,
  ) {
    console.log(
      `Usuário autenticado (${currentUserId}) com papel: ${currentUserRole}`,
    );
    // Cria a ability usando o papel real do usuário autenticado
    const ability = this.caslAbilityFactory.createForUser(
      [
        {
          id: currentUserId,
          companyId,
          role: currentUserRole,
        },
      ],
      companyId,
    );
    console.log('Regras da ability:', ability.rules);
    // Se o usuário atual não tem permissão para gerenciar empregados, lança exceção
    if (!ability.can('manage', 'Employee')) {
      throw new AddEmployeePermissionException();
    }
    // Caso contrário, adiciona o usuário à empresa
    return this.employeeRepository.addUserToCompany(newUserId, companyId, role);
  }
}
