import { UnauthorizedException } from '@nestjs/common';

export class AddEmployeePermissionException extends UnauthorizedException {
  constructor() {
    super('Você não tem permissão para adicionar empregados.');
  }
}

