import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<UserRole[]>(
      'roles',
      context.getHandler(),
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // Se não há papéis exigidos, permite acesso
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.employees) {
      throw new ForbiddenException('Usuário não autenticado ou sem permissão.');
    }

    console.log('👤 Usuário autenticado:', user);

    // ✅ Verifica se o usuário tem pelo menos um dos papéis exigidos
    const hasRole = user.employees.some((employee) =>
      requiredRoles.includes(employee.role as UserRole),
    );

    if (!hasRole) {
      console.log('❌ Usuário sem permissão:', user.employees);
      throw new ForbiddenException(
        'Usuário sem permissão para acessar este recurso.',
      );
    }

    return true;
  }
}
