import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

import { Action, Subject } from '@/infrastructure/auth/permissions';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import { CaslAbilityFactory } from '@/tests/factories/casl/casl-ability.factory';

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly caslAbilityFactory: CaslAbilityFactory,
    private readonly employeeRepository: PrismaEmployeeRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.get<UserRole[]>(
      'roles',
      context.getHandler(),
    );
    if (!requiredRoles) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user;

    if (!user) return false;

    const companyId = request.params.companyId;

    // 🔥 Busca funcionários do usuário no banco de dados
    const employees = await this.employeeRepository.findByUserId(user.id);
    const ability = this.caslAbilityFactory.createForUser(
      employees.map((employee) => ({
        ...employee,
        updatedAt: new Date(), // add the missing updatedAt property
      })),
      companyId,
    );

    return requiredRoles.some((role) =>
      ability.can(Action.Manage, role as Subject.User),
    );
  }
}
