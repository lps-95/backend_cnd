import { UserRole } from '@/domain/entities/employee.entity';
import { User } from '@/domain/entities/user.entity';
import { CaslAbilityFactory } from '@/infrastructure/casl/casl-ability.factory';
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Action } from '../permissions';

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
    console.log('🚀 PoliciesGuard - Roles exigidas:', requiredRoles);

    // Se não houver roles definidas, libera acesso
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as User;
    console.log('🚀 PoliciesGuard - Usuário recebido:', user);

    // Se o usuário não estiver autenticado, bloqueia o acesso
    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    // Obtém `companyId` dos parâmetros ou do primeiro vínculo do usuário
    const companyId =
      request.params.companyId ||
      (user.employees?.length ? user.employees[0].companyId : undefined);

    if (!companyId) {
      throw new ForbiddenException(
        '🚫 Você não tem permissão para acessar esta empresa.',
      );
    }

    console.log('🚀 PoliciesGuard - CompanyId obtido:', companyId);

    // Busca funcionários do usuário no banco de dados
    const employees = await this.employeeRepository.findByUserId(user.id);
    console.log('🚀 PoliciesGuard - Employees retornados:', employees);

    if (!employees.length) {
      throw new ForbiddenException(
        '🚫 Você não está associado a nenhuma empresa.',
      );
    }

    const ability = this.caslAbilityFactory.createForUser(
      employees.map((employee) => ({
        ...employee,
        updatedAt: new Date(),
      })),
      companyId,
    );
    console.log('🚀 PoliciesGuard - Abilities geradas:', ability.rules);

    const hasPermission = requiredRoles.some((role) =>
      ability.can(Action.Manage, role as any),
    );

    if (!hasPermission) {
      throw new ForbiddenException('🚫 Você não tem permissão para esta ação.');
    }

    return true;
  }
}
